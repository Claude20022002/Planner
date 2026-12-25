/**
 * Cache du jeu complet de la semaine pour l'assistant (IAG-02 étape 3, avenant § 4). Une entrée par
 * (école, semaine) garde les lignes de chaque source et leur version. À chaque usage, les versions
 * sont relues d'abord, puis seulement ce qui a changé : les séances ligne par ligne, les autres sources
 * en entier ; les sources sans horodatage toujours. Une ligne datée des 2 dernières secondes est
 * « à revoir » (deux écritures dans la même seconde, q. 5). Le jeu est réassemblé à chaque usage.
 *
 * Isolation (q. 12) : la clé est l'objet contexte de l'école (WeakMap), lu sans repli ; hors
 * contexte, rien n'est gardé. Une lecture en cours est une promesse partagée ; une lecture qui
 * échoue retire l'entrée. Mémoire : 12 entrées par école au plus (q. 6), 10 minutes sans usage (q. 7).
 * Rien de ce cache ne part chez le fournisseur : il ne sert qu'au calcul sur le serveur.
 */
import { createHash } from "node:crypto";
import { contexteDeLaRequete } from "../../contexte/etablissement.js";
import { datesDeLaSemaine } from "../planning/studio/semaine.js";
import { assemblerJeu } from "./assemblageJeu.js";
import { SEANCES, SOURCES, lignesDe } from "./sourcesJeu.js";

const A_REVOIR_MS = 2000;
const entier = (valeur, defaut) => (Number.isInteger(Number(valeur)) && Number(valeur) > 0 ? Number(valeur) : defaut);
const empreinte = (liste) =>
    createHash("sha256")
        .update(liste.map((v) => `${v.cle}|${v.maj}`).sort().join("\n"))
        .digest("hex")
        .slice(0, 16);

/**
 * @param {object} [options] sources, assemblage, horloge et contexte remplaçables pour les tests
 * @returns {{ lire: (date: string) => Promise<{ jeu: object, compteur: object }>, vider: () => void, taille: (contexte: object) => number, balayer: () => void, arreter: () => void }}
 */
export const creerCache = ({
    seances = SEANCES,
    sources = SOURCES,
    assembler = assemblerJeu,
    maintenant = Date.now,
    contexte = contexteDeLaRequete,
    entrees = entier(process.env.IA_ASSISTANT_CACHE_ENTREES, 12),
    minutes = entier(process.env.IA_ASSISTANT_CACHE_MINUTES, 10),
} = {}) => {
    let parEcole = new WeakMap(); // contexte de l'école → Map(lundi → entrée), dans l'ordre d'usage
    let ecoles = new Set(); // les mêmes Map, pour le balayeur (une WeakMap ne se parcourt pas)
    let balayeur = null;
    const duree = minutes * 60000;

    /** Une source relue. Celles sans horodatage, lues à chaque usage, sont comptées à part (q. 4). */
    const relire = async (source, dates, portee, etat, compteur) => {
        const valeur = await source.lire(dates, portee);
        if (source.regle === "relireToujours") compteur.lignesSansVersion += lignesDe(source, valeur);
        else {
            compteur.lignesLues += lignesDe(source, valeur);
            compteur.sourcesRelues.push(source.nom);
        }
        etat.lus[source.nom] = valeur;
    };

    /** Met l'entrée à jour (état neuf, posé seulement si tout a réussi) et rend le jeu. */
    const rafraichir = async (ancien, dates) => {
        const debut = maintenant();
        const compteur = { lignesLues: 0, lignesSansVersion: 0, lignesDeVersion: 0, sourcesRelues: [] };
        const etat = { lus: {}, versions: {}, aRevoir: new Set(), majSeances: new Map(), seances: new Map() };
        const change = new Set();
        const recent = (liste) => liste.some((v) => v.maj > debut - A_REVOIR_MS);

        // 1. Versions de toutes les sources sans portée, et des séances, avant toute lecture
        const libres = sources.filter((s) => !s.portee);
        const [versionSeances, ...versions] = await Promise.all([
            seances.version(dates),
            ...libres.map((s) => (s.regle === "relireToujours" ? null : s.version(dates))),
        ]);
        compteur.lignesDeVersion += versionSeances.length;
        const aRelire = [];
        libres.forEach((s, i) => {
            if (s.regle === "relireToujours") return void aRelire.push(s);
            compteur.lignesDeVersion += versions[i].length;
            etat.versions[s.nom] = empreinte(versions[i]);
            if (recent(versions[i])) etat.aRevoir.add(s.nom);
            const depend = (s.dependDe ?? []).some((nom) => change.has(nom));
            if (!ancien || ancien.versions[s.nom] !== etat.versions[s.nom] || ancien.aRevoir.has(s.nom) || depend) change.add(s.nom);
            if (change.has(s.nom)) aRelire.push(s);
            else etat.lus[s.nom] = ancien.lus[s.nom];
        });

        // 2. Séances : tout si l'entrée est neuve ou si une dépendance a changé, sinon ligne par ligne
        const toutes = !ancien || seances.dependDe.some((nom) => change.has(nom));
        const ids = [];
        for (const { id, maj } of versionSeances) {
            etat.majSeances.set(id, maj);
            if (maj > debut - A_REVOIR_MS) etat.aRevoir.add(id);
            const garde = !toutes && ancien.seances.get(id);
            if (garde && ancien.majSeances.get(id) === maj && !ancien.aRevoir.has(id)) etat.seances.set(id, garde);
            else ids.push(id);
        }
        const [lignes] = await Promise.all([
            toutes ? seances.lire(dates) : ids.length ? seances.lire(dates, ids) : [],
            ...aRelire.map((s) => relire(s, dates, undefined, etat, compteur)),
        ]);
        compteur.lignesLues += lignes.length;
        if (toutes || ids.length) compteur.sourcesRelues.push(seances.nom);
        // Une séance lue mais absente de la version (créée entre les deux) sera vue à l'usage suivant
        for (const ligne of lignes) if (etat.majSeances.has(ligne.id_affectation)) etat.seances.set(ligne.id_affectation, ligne);
        etat.lus.seances = seances.trier([...etat.seances.values()]);

        // 3. Sources à portée, dans l'ordre : leur portée vient des sources déjà à jour
        for (const s of sources.filter((x) => x.portee)) {
            const portee = s.portee(etat.lus);
            const version = await s.version(dates, portee);
            compteur.lignesDeVersion += version.length;
            etat.versions[s.nom] = empreinte(version);
            if (recent(version)) etat.aRevoir.add(s.nom);
            if (!ancien || ancien.versions[s.nom] !== etat.versions[s.nom] || ancien.aRevoir.has(s.nom)) await relire(s, dates, portee, etat, compteur);
            else etat.lus[s.nom] = ancien.lus[s.nom];
        }
        return { etat, jeu: assembler(dates, etat.lus), compteur };
    };

    const balayer = () => {
        const limite = maintenant() - duree;
        for (const semaines of ecoles) {
            for (const [lundi, entree] of semaines) if (!entree.enCours && entree.dernierUsage < limite) semaines.delete(lundi);
            if (!semaines.size) ecoles.delete(semaines);
        }
    };

    const lire = async (date) => {
        const dates = datesDeLaSemaine(date);
        const ecole = contexte();
        // Hors contexte : lecture directe, aucune entrée, pas même sous l'école par défaut
        if (!ecole) return rafraichir(null, dates).then(({ jeu, compteur }) => ({ jeu, compteur }));
        if (!parEcole.has(ecole)) parEcole.set(ecole, new Map());
        const semaines = parEcole.get(ecole);
        ecoles.add(semaines);
        if (!balayeur) balayeur = setInterval(balayer, 60000).unref?.() ?? null;
        const [lundi] = dates;
        let entree = semaines.get(lundi);
        if (entree && !entree.enCours && maintenant() - entree.dernierUsage > duree) entree = null;
        if (entree?.enCours) return entree.enCours;
        const ancien = entree?.etat ?? null;
        const nouvelle = { etat: ancien, dernierUsage: maintenant(), enCours: null };
        nouvelle.enCours = rafraichir(ancien, dates).then(
            ({ etat, jeu, compteur }) => {
                nouvelle.etat = etat;
                nouvelle.enCours = null;
                return { jeu, compteur };
            },
            (erreur) => {
                if (semaines.get(lundi) === nouvelle) semaines.delete(lundi);
                throw erreur;
            },
        );
        // Dans l'ordre d'usage : la moins récemment utilisée sort au-delà de la borne
        semaines.delete(lundi);
        semaines.set(lundi, nouvelle);
        while (semaines.size > entrees) semaines.delete(semaines.keys().next().value);
        return nouvelle.enCours;
    };

    return {
        lire,
        balayer,
        taille: (ecole) => parEcole.get(ecole)?.size ?? 0,
        vider: () => {
            parEcole = new WeakMap();
            ecoles = new Set();
        },
        arreter: () => {
            if (balayeur) clearInterval(balayeur);
            balayeur = null;
        },
    };
};

let cacheParDefaut = null;

/** Le jeu complet de la semaine d'une date, par le cache du processus. */
export const jeuParLeCache = (date) => (cacheParDefaut ??= creerCache()).lire(date);

/** Pour les tests : vide le cache du processus et arrête son balayeur. */
export const viderCache = () => {
    cacheParDefaut?.arreter();
    cacheParDefaut = null;
};
