/**
 * Règles chiffrées des justificatifs d'absence (VSC-03a, plan § 3, validé par le chef le 10 déc. 2026).
 * Une seule liste : aucune de ces valeurs n'est écrite ailleurs, pour que l'école puisse un jour les
 * régler sans toucher au code. Les dates sont celles de l'école (planning/affectationRules.js).
 */

/** Le fichier : PDF ou image, 5 Mo au plus, un seul par dépôt (questions 1 et 2). */
export const TAILLE_MAX_JUSTIFICATIF = 5 * 1024 * 1024;
export const TYPES_JUSTIFICATIF = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
export const EXTENSIONS = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Jours pendant lesquels l'étudiant dépose, comptés depuis la séance ; après un refus, depuis la décision (question 6). */
export const DELAI_DEPOT_JOURS = 15;
export const DELAI_REDEPOT_JOURS = 7;

/** Combien d'absences par dépôt, de dépôts en attente par étudiant, de dépôts par heure (questions 7 et abus). */
export const SEANCES_MAX_PAR_DEPOT = 30;
export const DEPOTS_EN_ATTENTE_MAX = 5;
export const DEPOTS_PAR_HEURE = 10;
/** Dépôts par heure et par compte de la scolarité au guichet (lot 3, question 7 du plan). */
export const DEPOTS_GUICHET_PAR_HEURE = 30;

/** Le fichier est effacé 12 mois après la décision, ou après le dépôt s'il n'a pas été traité (question 3). */
export const CONSERVATION_MOIS = 12;

/** Le motif de refus, écrit par la scolarité, lu par l'étudiant seul (question 9). */
export const MOTIF_REFUS_MAX = 300;

/** États d'une absence pour l'étudiant. */
export const ETATS_ABSENCE = ["a_justifier", "en_attente", "justifiee", "refusee", "delai_depasse"];

const JOUR_MS = 24 * 3600 * 1000;

/** Date AAAA-MM-JJ plus `n` jours (calcul en UTC à midi : aucun décalage d'heure d'été). */
export const plusJours = (date, n) => new Date(Date.parse(`${String(date).slice(0, 10)}T12:00:00Z`) + n * JOUR_MS).toISOString().slice(0, 10);

/** Dernier jour où l'on peut déposer pour une absence : 15 jours après la séance. */
export const limiteDepot = (dateSeance) => plusJours(dateSeance, DELAI_DEPOT_JOURS);

/** Date de l'école (AAAA-MM-JJ) d'un instant, passée en paramètre pour pouvoir être figée dans un test. */
export const jourDe = (instant, fuseau) => new Date(instant).toLocaleDateString("en-CA", { timeZone: fuseau });

/** Échéance du fichier : la date de départ plus la durée de conservation, en mois du calendrier. */
export const echeanceFichier = (depart, mois = CONSERVATION_MOIS) => {
    const echeance = new Date(depart);
    echeance.setMonth(echeance.getMonth() + mois);
    return echeance;
};

/** Vrai dès que l'échéance est atteinte. Une date illisible ne purge rien. */
export const fichierEchu = (depart, maintenant = new Date()) => {
    if (!depart || Number.isNaN(new Date(depart).getTime())) return false;
    return maintenant.getTime() >= echeanceFichier(depart).getTime();
};
