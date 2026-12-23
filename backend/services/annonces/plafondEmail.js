/**
 * Jour civil et décision du plafond des annonces avec courriel (COU-12, question 5).
 * Le jour suit le fuseau demandé. Un fuseau vide ou inconnu donne UTC.
 */

import { estFuseau } from "../../config/fuseau.js";

/** Vingt annonces avec courriel par enseignant et par jour civil. */
export const PLAFOND_ANNONCES_EMAIL = 20;

/** Code renvoyé avec le statut 429 quand le plafond du jour est atteint. */
export const CODE_QUOTA_EMAIL = "ANNONCES_EMAIL_QUOTA";

let lireInstant = () => new Date();

/** Instant du plafond. Les tests remplacent l'horloge, le service lit toujours cet instant. */
export const maintenant = () => lireInstant();

/** Pose l'horloge des tests. Sans argument, l'horloge réelle revient. */
export const reglerHorloge = (lire) => {
    lireInstant = typeof lire === "function" ? lire : () => new Date();
};

/** Fuseau du jour civil. Vide ou inconnu : UTC. */
export const fuseauDuJour = (fuseau) => {
    const nom = String(fuseau ?? "").trim();
    return nom && estFuseau(nom) ? nom : "UTC";
};

const parties = (instant, fuseau) => {
    const brut = Object.fromEntries(
        new Intl.DateTimeFormat("en-CA", {
            timeZone: fuseau,
            hourCycle: "h23",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        })
            .formatToParts(instant)
            .filter((p) => p.type !== "literal")
            .map((p) => [p.type, p.value])
    );
    return {
        annee: Number(brut.year),
        mois: Number(brut.month),
        jour: Number(brut.day),
        heure: Number(brut.hour) % 24,
        minute: Number(brut.minute),
        seconde: Number(brut.second),
    };
};

const commeSiUtc = (instant, fuseau) => {
    const p = parties(instant, fuseau);
    return Date.UTC(p.annee, p.mois - 1, p.jour, p.heure, p.minute, p.seconde);
};

/** Instant UTC du minuit qui ouvre le jour civil « AAAA-MM-JJ » dans le fuseau. */
const minuitCivil = (jour, fuseau) => {
    const naif = Date.parse(`${jour}T00:00:00.000Z`);
    let instant = naif - (commeSiUtc(new Date(naif), fuseau) - naif);
    const ecart = commeSiUtc(new Date(instant), fuseau) - naif;
    if (ecart !== 0) instant -= ecart;
    return new Date(instant);
};

const jourSuivant = (jour) => {
    const [annee, mois, quantieme] = jour.split("-").map(Number);
    const date = new Date(Date.UTC(annee, mois - 1, quantieme));
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
};

/** Jour civil « AAAA-MM-JJ » de l'instant dans le fuseau. */
export const jourCivil = (instant, fuseau) => {
    const p = parties(instant, fuseauDuJour(fuseau));
    return `${p.annee}-${String(p.mois).padStart(2, "0")}-${String(p.jour).padStart(2, "0")}`;
};

/** Début inclus et fin exclue du jour civil qui contient l'instant. */
export const bornesJourCivil = (instant, fuseau) => {
    const zone = fuseauDuJour(fuseau);
    const jour = jourCivil(instant, zone);
    return { debut: minuitCivil(jour, zone), fin: minuitCivil(jourSuivant(jour), zone) };
};

/** Vrai si cette annonce avec courriel dépasse le plafond du jour. */
export const quotaDepasse = ({ compte, avecEmail, horsPlafond }) =>
    avecEmail === true && horsPlafond !== true && compte >= PLAFOND_ANNONCES_EMAIL;
