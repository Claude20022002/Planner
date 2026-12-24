/**
 * IAG-02 étape 3 (avenant, §§ 1 et 8), sur la base de test. (a) Le jeu lu source par source est égal,
 * champ pour champ, à `jeuCompletDeLaSemaine` du studio : si le studio change une lecture, ce test
 * échoue. (c) Le cache, dans le contexte de l'école : après chaque écriture faite par les modèles,
 * comme le font les services, il ne relit que la source touchée, et son jeu reste celui du studio.
 * « Stabiliser » attend que plus rien ne soit « à revoir » (2 s), pour compter les lectures d'une seule
 * écriture. Données fictives seulement ; deux écoles : `assistantPlanificationCacheDeuxEcoles.test.js`.
 */
import { dansEtablissement, etablissementParDefaut } from "../../contexte/etablissement.js";
import { Affectation, ContrainteDeclaree, Disponibilite, Evenement, Groupe, Salle } from "../../models/index.js";
import { jeuParLesSources } from "../../services/assistantPlanification/assemblageJeu.js";
import { creerCache } from "../../services/assistantPlanification/cache.js";
import { proposerDeplacement, proposerEnseignant, proposerSalle } from "../../services/assistantPlanification/propositions.js";
import { SEANCES, SOURCES } from "../../services/assistantPlanification/sourcesJeu.js";
import { jeuCompletDeLaSemaine } from "../../services/planning/studio/jeuComplet.js";
import { closeDatabase, resetDatabase } from "./helpers/testApp.js";
import { decale, remplirLaSemaine } from "./helpers/semaineAssistant.js";

let s; // la semaine fictive
let cache;

const dansLEcole = (fn) => dansEtablissement(etablissementParDefaut(), fn);
const attendre = (ms) => new Promise((fin) => setTimeout(fin, ms));
const parLeCache = (date = s.lundi, c = cache) => dansLEcole(() => c.lire(date));
/** Un usage du cache, comparé au jeu du studio lu au même moment ; rend le compteur. */
const coherent = async (date = s.lundi) => {
    const { jeu, compteur } = await parLeCache(date);
    expect(jeu).toEqual(await jeuCompletDeLaSemaine(date));
    return compteur;
};
const stabiliser = async () => {
    await attendre(2100);
    await parLeCache();
};
const seance = (champs) =>
    Affectation.create({
        date_seance: s.lundi, statut: "planifie", id_cours: s.fixture.cours.id_cours, id_groupe: s.fixture.autreGroupe.id_groupe,
        id_user_enseignant: s.coEnseignant.id_user, id_salle: s.fixture.salle.id_salle, id_creneau: s.fixture.creneau.id_creneau,
        id_user_admin: s.admin.id_user, ...champs,
    });
const idsDesSeances = async () => (await parLeCache()).jeu.seances.map((x) => x.id_affectation);

beforeAll(async () => {
    await resetDatabase();
    s = await remplirLaSemaine();
    cache = creerCache();
});

afterAll(async () => {
    cache.arreter();
    await closeDatabase();
});

describe("(a) cohérence d'une lecture complète", () => {
    test("la semaine de l'essai remplit chaque partie du jeu", async () => {
        const jeu = await jeuCompletDeLaSemaine(s.lundi);
        expect(jeu.seances).toHaveLength(2);
        expect(Object.keys(jeu.horaires).length).toBeGreaterThan(0);
        expect(jeu.occupations.map((o) => o.source).sort()).toEqual(["examen", "reservation"]);
        expect(jeu.enseignements).toHaveLength(1);
        expect(jeu.enseignements[0].groupes).toHaveLength(2);
        expect(jeu.enseignements[0].co_enseignants).toHaveLength(1);
        expect(jeu.enseignements[0].composante).not.toBeNull();
        expect(jeu.evenements).toHaveLength(1);
        expect(Object.keys(jeu.trajets.paires)).toHaveLength(1);
        expect(jeu.declarations).toHaveLength(1);
        expect(jeu.plages[s.dates[1]]).toHaveLength(1);
        expect(jeu.cours.length).toBeGreaterThan(0);
    });

    test("le jeu lu source par source est celui de jeuCompletDeLaSemaine, champ pour champ", async () => {
        const [studio, { jeu, lignesLues }] = await Promise.all([jeuCompletDeLaSemaine(s.lundi), jeuParLesSources(s.lundi)]);
        expect(jeu).toEqual(studio);
        expect(lignesLues).toBeGreaterThan(0);
    });

    test("la même chose depuis un autre jour de la semaine, et pour une semaine vide", async () => {
        expect((await jeuParLesSources(s.dates[3])).jeu).toEqual(await jeuCompletDeLaSemaine(s.dates[3]));
        const vide = decale(s.lundi, 7 * 40);
        const { jeu } = await jeuParLesSources(vide);
        expect(jeu.seances).toEqual([]);
        expect(jeu).toEqual(await jeuCompletDeLaSemaine(vide));
    });

    test("une entrée ne garde ni nom, ni titre, ni libellé, ni texte libre", async () => {
        const { lus } = await jeuParLesSources(s.lundi);
        const interdites = /^(nom|prenom|nom_[a-z_]+|email|telephone|titre|libelle|description|raison|motif|motif_refus|phrase|justification_force)$/;
        const cles = [];
        const parcourir = (x) => {
            if (Array.isArray(x)) return x.forEach(parcourir);
            if (x && typeof x === "object" && !(x instanceof Date)) for (const [cle, v] of Object.entries(x)) cles.push(cle), parcourir(v);
        };
        parcourir(lus);
        expect(cles.filter((c) => interdites.test(c))).toEqual([]);
        expect(JSON.stringify(lus)).not.toMatch(/fictiv|fictif|Algorithmique|Informatique/i);
    });
});

describe("(c) le cache, écriture par écriture", () => {
    test("1. deux usages sans écriture : aucune ligne du jeu lue, seules les versions et les sources sans date", async () => {
        await coherent();
        await stabiliser();
        const compteur = await coherent();
        expect(compteur).toMatchObject({ lignesLues: 0, sourcesRelues: [] });
        expect(compteur.lignesDeVersion).toBeGreaterThan(0);
        expect(compteur.lignesSansVersion).toBeGreaterThan(0);
    });

    test("2. une séance modifiée : cette seule séance est relue", async () => {
        await stabiliser();
        await s.fixture.affectation.update({ id_salle: s.salleSud.id_salle });
        expect(await coherent()).toMatchObject({ lignesLues: 1, sourcesRelues: ["seances"] });
    });

    test("3. une séance annulée, déplacée hors de la semaine ou supprimée sort de l'entrée", async () => {
        const [annulee, deplacee, supprimee] = await Promise.all([seance(), seance({ date_seance: s.dates[2] }), seance({ date_seance: s.dates[4] })]);
        await coherent();
        await stabiliser();
        await annulee.update({ statut: "annule" });
        await deplacee.update({ date_seance: decale(s.lundi, 9) });
        await supprimee.destroy();
        await coherent();
        const ids = await idsDesSeances();
        for (const x of [annulee, deplacee, supprimee]) expect(ids).not.toContain(x.id_affectation);
    });

    test("3 bis. une séance supprimée et une autre créée, même nombre : la supprimée sort, la nouvelle entre", async () => {
        const avant = await seance();
        await coherent();
        await stabiliser();
        const nombre = (await idsDesSeances()).length;
        await avant.destroy();
        const apres = await seance({ date_seance: s.dates[3] });
        await coherent();
        const ids = await idsDesSeances();
        expect(ids).toHaveLength(nombre);
        expect(ids).toContain(apres.id_affectation);
        expect(ids).not.toContain(avant.id_affectation);
    });

    test.each([
        ["une disponibilité supprimée", () => Disponibilite.destroy({ where: { id_user_enseignant: s.enseignant.id_user } }), ["declarations"]],
        ["une salle modifiée", () => Salle.update({ capacite: 35 }, { where: { id_salle: s.salleSud.id_salle } }), ["occupations", "salles"]],
        ["un effectif changé", () => Groupe.update({ effectif: 31 }, { where: { id_groupe: s.fixture.groupe.id_groupe } }), ["groupes"]],
        ["un événement bloquant ajouté", () => Evenement.create({ titre: "Autre journée fictive", type_evenement: "reunion", date_debut: s.dates[2], date_fin: s.dates[2], portee: "etablissement", date_confirmee: true, id_user_createur: s.admin.id_user }), ["evenements"]],
    ])("4. %s : seule la source touchée est relue (et celles qui en dépendent)", async (_nom, ecrire, relues) => {
        await stabiliser();
        await ecrire();
        const compteur = await coherent();
        expect([...compteur.sourcesRelues].sort()).toEqual(relues);
    });

    test("5. une plage déclarée ajoutée (source sans date) est relue à chaque usage, comptée à part", async () => {
        await stabiliser();
        await ContrainteDeclaree.create({
            id_version: s.version.id_version, gabarit: "plage_a_eviter", nature: "souhait", insistance: "normal",
            cibles: [{ type: "groupe", id: s.fixture.groupe.id_groupe }], parametres: { jours: ["jeudi"], debut: "14:00", fin: "18:00" },
        });
        const compteur = await coherent();
        expect(compteur).toMatchObject({ lignesLues: 0, sourcesRelues: [] });
        // Les plages en vigueur à chaque date, quel que soit leur jour : celle de mardi et la nouvelle
        expect((await parLeCache()).jeu.plages[s.dates[3]].map((p) => p.gabarit)).toEqual(["plage_interdite", "plage_a_eviter"]);
    });

    test("6. deux écritures coup sur coup, un usage entre les deux : jamais servi périmé", async () => {
        await stabiliser();
        await s.fixture.affectation.update({ id_salle: s.fixture.salle.id_salle });
        await coherent();
        await s.fixture.affectation.update({ id_salle: s.salleSud.id_salle });
        await coherent();
        const { jeu } = await parLeCache();
        expect(jeu.seances.find((x) => x.id_affectation === s.fixture.affectation.id_affectation).id_salle).toBe(s.salleSud.id_salle);
    });

    test("9. deux demandes simultanées sur la même semaine : une seule lecture", async () => {
        const neuf = creerCache();
        const [a, b] = await Promise.all([parLeCache(s.lundi, neuf), parLeCache(s.dates[2], neuf)]);
        expect(a).toBe(b);
        neuf.arreter();
    });

    test("10. au-delà de la borne, la semaine la moins récemment utilisée sort", async () => {
        const petit = creerCache({ entrees: 1 });
        await parLeCache(s.lundi, petit);
        await parLeCache(decale(s.lundi, 7), petit);
        const { compteur } = await parLeCache(s.lundi, petit);
        expect(compteur.sourcesRelues).toContain("seances");
        expect(petit.taille(etablissementParDefaut())).toBe(1);
        petit.arreter();
    });

    test("lignes gelées en profondeur (relecture de l'équipe 6) : assembler et proposer n'écrivent jamais dans le cache", async () => {
        const geler = (x) => {
            if (x && typeof x === "object" && !Object.isFrozen(x)) {
                Object.freeze(x);
                Object.values(x).forEach(geler);
            }
            return x;
        };
        const gelee = (source) => ({ ...source, lire: async (...args) => geler(await source.lire(...args)) });
        const fige = creerCache({ seances: gelee(SEANCES), sources: SOURCES.map(gelee) });
        await parLeCache(s.lundi, fige);
        const { jeu } = await parLeCache(s.lundi, fige);
        const seanceVue = jeu.seances.find((x) => x.id_affectation === s.fixture.affectation.id_affectation);
        const pour = "essai:SEA-1";
        expect(() => proposerSalle({ jeu, seance: seanceVue, pour })).not.toThrow();
        expect(() => proposerEnseignant({ jeu, seance: seanceVue, idUser: s.coEnseignant.id_user, pour })).not.toThrow();
        for (const date of s.dates.slice(0, 3)) {
            for (const periode of ["matin", "apres_midi"]) expect(() => proposerDeplacement({ jeu, seance: seanceVue, date, periode, regime: "initiale", pour })).not.toThrow();
        }
        expect(await coherent()).toBeDefined();
        fige.arreter();
    });

    test("hors contexte, mode strict éteint : le jeu est lu, aucune entrée n'est créée", async () => {
        const neuf = creerCache();
        const { jeu } = await neuf.lire(s.lundi);
        expect(jeu).toEqual(await jeuCompletDeLaSemaine(s.lundi));
        expect(neuf.taille(etablissementParDefaut())).toBe(0);
        neuf.arreter();
    });
});
