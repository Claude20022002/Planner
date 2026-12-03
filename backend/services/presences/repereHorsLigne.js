/** Contrat signé et contrôle des heures hors ligne. Aucune donnée nominative dans le repère. */
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { contexteCourant } from "../../contexte/etablissement.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { ErreurMetier } from "../planning/enseignements.js";
import { limiteApresCoup, plusJours } from "./apresCoup.js";

const TOLERANCE = 10 * 60_000;
export const MAX_ATTENDUS = 5000;
export const MAX_PREPARATIONS = 20;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const STATUTS = new Set(["present", "retard", "absent"]);
const calendrier = new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU_ECOLE, year: "numeric", month: "2-digit", day: "2-digit" });

/** Date civile dans le fuseau de l'école, sans hypothèse sur les journées de 24 heures. */
export const jourDe = (ms) => calendrier.format(new Date(ms));

/** Premier instant où le jour de l'école est strictement postérieur au délai M-1. */
export const echeanceDe = (jour) => {
    const dernier = limiteApresCoup(jour);
    const lendemain = Date.parse(`${plusJours(dernier, 1)}T00:00:00Z`);
    let bas = lendemain - 24 * 3600_000;
    let haut = lendemain + 24 * 3600_000;
    while (haut - bas > 1) {
        const milieu = Math.floor((haut + bas) / 2);
        if (jourDe(milieu) <= dernier) bas = milieu;
        else haut = milieu;
    }
    return haut;
};

const cles = () => {
    const texte = process.env.APPEL_HORS_LIGNE_CLES ?? "";
    const entrees = texte ? texte.split(",") : [];
    if (entrees.some((entree) => !/^[\w-]{1,24}:[0-9a-f]{64}$/.test(entree)) ||
        new Set(entrees.map((entree) => entree.split(":")[0])).size !== entrees.length) {
        throw new ErreurMetier("La configuration de l'appel hors ligne est indisponible.", 503);
    }
    return new Map(entrees.map((entree) => {
        const [version, secret] = entree.split(":");
        return [version, Buffer.from(secret, "hex")];
    }));
};

/** L'absence de secret dédié laisse le parcours en ligne disponible. */
export const horsLigneDisponible = () => Boolean(process.env.APPEL_HORS_LIGNE_CLES);

const mac = (secret, usage, corps) => createHmac("sha256", secret).update(usage).update("\0").update(corps).digest("base64url");

export const erreurRepere = () => new ErreurMetier("Cette préparation ne peut plus être ouverte. Préparez la séance à nouveau ou utilisez la feuille d'appel.", 410, "REPERE_INDISPONIBLE");

const porteePour = ({ hote, user, id, appareil }) => [hote, contexteCourant().nom, user.id_user, id, appareil];

/** Préparation bornée et clé AES propre à cette préparation et à son périmètre. */
export const creerRepere = (contexte, donnees) => {
    const [active] = cles();
    if (!active) throw new ErreurMetier("L'appel hors ligne est indisponible.", 503, "HORS_LIGNE_INDISPONIBLE");
    const [version, secret] = active;
    const repere = { ...donnees, portee: porteePour(contexte), fuseau: FUSEAU_ECOLE, nonce: randomUUID() };
    const corps = `${version}.${Buffer.from(JSON.stringify(repere)).toString("base64url")}`;
    return { repere: `${corps}.${mac(secret, "repere-v1", corps)}`, cle: mac(secret, "brouillon-v1", corps) };
};

/** Vérifie la signature et la portée, avec les versions précédentes pendant une rotation. */
export const lireRepere = (contexte, valeur) => {
    if (typeof valeur !== "string" || valeur.length > 2048) throw erreurRepere();
    const [version, charge, signature, surplus] = valeur.split(".");
    if (!charge || !/^[\w-]{43}$/.test(signature ?? "") || surplus !== undefined) throw erreurRepere();
    const secret = cles().get(version);
    if (!secret) throw erreurRepere();
    const corps = `${version}.${charge}`;
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(mac(secret, "repere-v1", corps)))) throw erreurRepere();
    const repere = JSON.parse(Buffer.from(charge, "base64url").toString("utf8"));
    if (JSON.stringify(repere.portee) !== JSON.stringify(porteePour(contexte))) throw new ErreurMetier("Accès à cette préparation retiré.", 403, "DROIT_RETIRE");
    if (repere.fuseau !== FUSEAU_ECOLE) throw erreurRepere();
    return { repere, cle: mac(secret, "brouillon-v1", corps) };
};

/** Empreinte stable d'un objet reconstruit dans l'ordre du contrat. */
export const empreinteDe = (valeur) => createHash("sha256").update(JSON.stringify(valeur)).digest("hex");

const entierPositif = (valeur) => Number.isSafeInteger(valeur) && valeur >= 0;
const mesureValide = (mesure) => entierPositif(mesure?.declare) && mesure.declare <= 8.64e15 && entierPositif(mesure?.ecoule);
const mesureDe = ({ declare, ecoule }) => ({ declare, ecoule });

/** Valide et canonise le contenu avant l'accès à la base. */
export const lireLot = (brut) => {
    if (typeof brut?.lot !== "string" || !UUID.test(brut.lot) || !mesureValide(brut.fin) || !Array.isArray(brut.choix) || brut.choix.length > MAX_ATTENDUS ||
        brut.choix.some((c) => !entierPositif(c?.id) || !c.id || !STATUTS.has(c.statut) || !mesureValide(c))) {
        throw new ErreurMetier("Cet appel est incomplet ou illisible. Reprenez la saisie en ligne.", 400, "LOT_INVALIDE");
    }
    const choix = brut.choix.map((c) => ({ id: c.id, statut: c.statut, ...mesureDe(c) })).sort((a, b) => a.id - b.id);
    return { lot: brut.lot, fin: mesureDe(brut.fin), choix };
};

/** L'heure déclarée et l'estimation doivent appartenir à la journée de la séance. */
export const heuresValides = ({ fin, choix }, repere, reception) =>
    reception < repere.echeance && [fin, ...choix].every(({ declare, ecoule }) => {
        const estime = repere.ancre + ecoule;
        return declare >= repere.ancre && declare <= fin.declare && ecoule <= fin.ecoule &&
            estime <= reception && declare <= reception && Math.abs(declare - estime) <= TOLERANCE &&
            jourDe(declare) === repere.jour && jourDe(estime) === repere.jour;
    });
