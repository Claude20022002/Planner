/**
 * Règles du calendrier d'une séance (EDT-09) : références introuvables, date passée, jour et
 * grille du créneau, plages déclarées par l'école, événements bloquants. Fonctions pures.
 */
import { jourDe, seChevauchent } from "./jeu.js";

/** Année d'étude d'un niveau (« L2 » → 2), comme `anneeDepuisNiveau` du serveur (config/referentiel.js). */
export const anneeDuNiveau = (niveau) => {
    const chiffre = String(niveau || "").match(/\d/);
    return chiffre ? Number(chiffre[0]) : null;
};

/**
 * Un événement bloquant concerne-t-il cette séance ? Hors de ses heures, non ; sinon selon sa
 * portée (école, campus de la salle, filière, niveau d'une filière, groupe occupé).
 * @param {object} contexte salle ({ id_campus }), groupe ({ id_filiere, annee, niveau }),
 *   groupesOccupes (Set ou liste), creneau (heures du jour)
 */
export const evenementConcerne = (evenement, { salle, groupe, groupesOccupes, creneau }) => {
    if (evenement.heure_debut && evenement.heure_fin && !seChevauchent(creneau, evenement)) return false;
    switch (evenement.portee) {
        case "etablissement":
            return true;
        case "campus":
            return Boolean(salle) && salle.id_campus === evenement.id_cible;
        case "filiere":
            return groupe.id_filiere === evenement.id_cible;
        case "niveau":
            return (
                (!evenement.id_cible || groupe.id_filiere === evenement.id_cible) &&
                (groupe.annee ?? anneeDuNiveau(groupe.niveau)) === anneeDuNiveau(evenement.niveau)
            );
        case "groupe":
            return (groupesOccupes instanceof Set ? groupesOccupes : new Set(groupesOccupes)).has(evenement.id_cible);
        default:
            return false;
    }
};

/** Références absentes : `introuvable`, une par référence ({ type, id }), et rien d'autre n'est évalué. */
export const reglesIntrouvables = (manquants) => manquants.map((reference) => ({ code: "introuvable", bloquant: true, faits: { reference } }));

/** Date passée, jour du créneau, grille (régime) du créneau. */
export const reglesCalendrier = ({ date, aujourdhui, creneau, regime }) => {
    const violations = [];
    const jour = jourDe(date);
    if (date < aujourdhui) violations.push({ code: "date_passee", bloquant: true, faits: { date } });
    if (jour !== creneau.jour_semaine) violations.push({ code: "jour_creneau", bloquant: true, faits: { date, jour, jourCreneau: creneau.jour_semaine } });
    if (creneau.regime !== regime) violations.push({ code: "grille_regime", bloquant: true, faits: { regime, regimeCreneau: creneau.regime } });
    return violations;
};

/**
 * Plages déclarées par l'école qui touchent la séance (MOT-13b), déjà retenues par le moteur
 * des contraintes : interdite → bloquant, à éviter → avertissement.
 */
export const reglesPlages = ({ plages = [] }) =>
    plages.map((p) => ({ code: p.code, bloquant: p.code === "plage_interdite", id_contrainte: p.id_contrainte }));

/** Événements bloquants du jour qui concernent la séance (fériés, examens, activités…). */
export const reglesEvenements = ({ evenements = [], salle, groupe, groupesOccupes, creneau }) =>
    evenements
        .filter((e) => evenementConcerne(e, { salle, groupe, groupesOccupes, creneau }))
        .map((e) => ({ code: "evenement", bloquant: true, id_evenement: e.id_evenement, faits: { evenement: e } }));
