/**
 * Date et période d'une intention de séance (IAG-02, étape 2, questions 2 et 5 de l'avenant). Module
 * pur : il lit le jeu complet de la semaine et rend les créneaux de la grille de l'école pour une date
 * et une période (« matin », « après-midi », « journée »). La limite entre matin et après-midi est la
 * règle qui existe déjà (`APRES_MIDI`, contraintes déclarées), importée et jamais recopiée.
 */
import { jourDe, minutes } from "../../../shared/planning/verdict/index.js";
import { APRES_MIDI } from "../moteur/contraintes/compilation.js";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const estDate = (v) => typeof v === "string" && DATE.test(v) && new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;

/** Heures effectives d'un créneau à une date (Ramadan compris), lues dans le jeu. */
export const horaireDe = (jeu, creneau, date) => jeu.horaires?.[`${creneau.id_creneau}|${date}`] ?? creneau;

/** Moment de la journée d'un créneau à une date : « matin » avant 12 h 30, « apres_midi » ensuite. */
export const momentDe = (jeu, creneau, date) => (minutes(horaireDe(jeu, creneau, date).heure_debut) < APRES_MIDI ? "matin" : "apres_midi");

/**
 * Créneaux de la grille pour une date, une période et un régime, triés par heure de début.
 * @param {object} jeu jeu complet de la semaine de la date
 * @param {string} date AAAA-MM-JJ
 * @param {"matin"|"apres_midi"|"journee"|undefined} periode toute la journée si absente
 * @param {string} regime régime du groupe (une grille par régime)
 */
export const creneauxDeLaPeriode = (jeu, date, periode, regime) =>
    jeu.creneaux
        .filter((c) => c.jour_semaine === jourDe(date) && (c.regime ?? "initiale") === regime)
        .filter((c) => !periode || periode === "journee" || momentDe(jeu, c, date) === periode)
        .sort((a, b) => minutes(horaireDe(jeu, a, date).heure_debut) - minutes(horaireDe(jeu, b, date).heure_debut));

/**
 * Contrôle la date d'une intention : dans l'année de l'école, et dans une semaine connue.
 * @returns {{ date: string } | { question: string }} la question à poser si la date ne va pas
 */
export const lireDate = (date, { annee } = {}) => {
    if (!estDate(date)) return { question: "date_absente" };
    if (annee && (date < annee.debut || date > annee.fin)) return { question: "date_hors_annee" };
    return { date };
};

/** La semaine affichée, contrôlée : un lundi, et le dimanche qui suit. */
export const lireSemaine = (semaine) => {
    if (!semaine || !estDate(semaine.lundi) || !estDate(semaine.dimanche)) return null;
    const ecart = (Date.parse(`${semaine.dimanche}T12:00:00Z`) - Date.parse(`${semaine.lundi}T12:00:00Z`)) / 86_400_000;
    return jourDe(semaine.lundi) === "lundi" && ecart === 6 ? { lundi: semaine.lundi, dimanche: semaine.dimanche } : null;
};
