/**
 * Règle de retard d'un devoir fichier (COU-02, lot 2, questions 20 à 24). Calculs seuls, sans base.
 *  - accepter : une copie tardive est prise et marquée en retard (défaut) ;
 *  - delai    : prise et marquée jusqu'à `date_fermeture`, puis refusée ;
 *  - fermer   : refusée après la date limite.
 * Un délai accordé devient la date limite de cet étudiant ; la fermeture n'arrive jamais avant elle.
 */
import { ErreurMetier } from "../planning/enseignements.js";

export const REGLES = ["accepter", "delai", "fermer"];
/** Un envoi commencé avant la fermeture peut arriver un peu après (question 24). */
export const TOLERANCE_MS = 5 * 60 * 1000;
export const DUREE_MAX_MS = 366 * 24 * 3600 * 1000;

/** Date à venir, à un an au plus, ou refus 400 avec `phrase`. */
export const dateAVenir = (valeur, phrase, maintenant = new Date()) => {
    const date = new Date(valeur ?? NaN);
    if (Number.isNaN(date.getTime()) || date <= maintenant || date - maintenant > DUREE_MAX_MS) throw new ErreurMetier(phrase, 400);
    return date;
};

/** Règle reçue, vérifiée : `{ regle_retard, date_fermeture }`. La seconde date ne sert qu'à `delai`. */
export const lireRegle = ({ regle_retard: regle, date_fermeture: fermeture }, limite, maintenant = new Date()) => {
    const choisie = regle ?? "accepter";
    if (!REGLES.includes(choisie)) throw new ErreurMetier("Règle de retard inconnue", 400);
    if (choisie !== "delai") return { regle_retard: choisie, date_fermeture: null };
    const date = dateAVenir(fermeture, "La date de fermeture doit être à venir (un an au plus)", maintenant);
    if (date <= limite) throw new ErreurMetier("La date de fermeture doit suivre la date limite", 400);
    return { regle_retard: "delai", date_fermeture: date };
};

/** Dates qui valent pour un étudiant : `{ limite, fermeture }` ; `fermeture` nulle quand le dépôt reste ouvert. */
export const echeancesDe = (devoir, jusquAu = null) => {
    const commune = new Date(devoir.date_limite);
    const accordee = jusquAu ? new Date(jusquAu) : null;
    const limite = accordee && accordee > commune ? accordee : commune;
    if (devoir.regle_retard === "fermer") return { limite, fermeture: limite };
    if (devoir.regle_retard !== "delai" || !devoir.date_fermeture) return { limite, fermeture: null };
    const fermeture = new Date(devoir.date_fermeture);
    return { limite, fermeture: fermeture > limite ? fermeture : limite };
};

/** Le serveur refuse-t-il une copie qui arrive maintenant ? La tolérance est comprise. */
export const depotRefuse = ({ fermeture }, maintenant = new Date()) => Boolean(fermeture) && maintenant.getTime() >= fermeture.getTime() + TOLERANCE_MS;

export const estEnRetard = ({ limite }, renduLe = new Date()) => limite <= new Date(renduLe);

/** Vrai si `apres` retire du temps à quelqu'un : date limite ou fermeture avancée (question 22). */
export const retireDuTemps = (avant, apres) =>
    apres.limite < avant.limite || (apres.fermeture?.getTime() ?? Infinity) < (avant.fermeture?.getTime() ?? Infinity);

/** En-tête d'un devoir, avec ses points à vérifier (COU-17), sa nature (COU-19) et les dates qui valent pour celui qui lit. */
export const enTeteDevoir = (devoir, jusquAu = null, maintenant = new Date()) => {
    const dates = echeancesDe(devoir, jusquAu);
    return {
        id: devoir.id_devoir,
        titre: devoir.titre,
        type: "fichier",
        consignes: devoir.consignes ?? null,
        date_limite: dates.limite,
        id_cours: devoir.id_cours,
        id_groupe: devoir.id_groupe,
        ouvert: dates.limite > maintenant,
        regle_retard: devoir.regle_retard ?? "accepter",
        date_fermeture: dates.fermeture,
        depot_ouvert: !dates.fermeture || dates.fermeture > maintenant,
        delai_accorde: Boolean(jusquAu),
        points_a_verifier: devoir.points_a_verifier ?? null,
        nature: devoir.nature ?? null,
    };
};
