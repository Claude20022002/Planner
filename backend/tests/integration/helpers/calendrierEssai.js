/** Dates civiles du jeu d’essai dans le fuseau configuré de l’école. */
import { FUSEAU_ECOLE } from "../../../config/fuseau.js";

export const jourDeLEcole = (instant = new Date(), fuseau = FUSEAU_ECOLE) =>
    instant.toLocaleDateString("en-CA", { timeZone: fuseau });

export const decalerJour = (jour, jours) => {
    const date = new Date(`${jour}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + jours);
    return date.toISOString().slice(0, 10);
};

export const prochainLundi = (jour = jourDeLEcole()) => {
    const semaine = new Date(`${jour}T00:00:00Z`).getUTCDay();
    return decalerJour(jour, ((8 - semaine) % 7) || 7);
};

export const anneeScolaire = (jour) => {
    const [annee, mois] = jour.split("-").map(Number);
    const debut = mois >= 9 ? annee : annee - 1;
    return `${debut}-${debut + 1}`;
};

export const DATE_SEANCE_ESSAI = prochainLundi();

/** Les specs Playwright utilisent la séance de janvier, les suites Jest une date relative. */
export const dateSeanceDeLaFixture = () =>
    process.env.JEST_WORKER_ID === undefined ? "2027-01-04" : DATE_SEANCE_ESSAI;
