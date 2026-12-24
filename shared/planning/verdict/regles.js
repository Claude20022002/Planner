/**
 * Toutes les règles d'une séance (EDT-09) : l'évaluateur unique que `validerAffectation` appelle
 * après ses lectures, et que le navigateur appellera sur le jeu de la semaine. Il ne lit rien :
 * il reçoit un contexte déjà lu et rend les violations dans l'ordre de `validerAffectation`.
 *
 * Contexte (toutes les heures sont celles du jour, Ramadan appliqué) :
 *   manquants      [{ type, id }]  références introuvables ; si non vide, rien d'autre n'est évalué
 *   date, aujourdhui, regime (grille de la filière), titulaire (id de l'enseignant de la séance)
 *   creneau        { id_creneau, jour_semaine, heure_debut, heure_fin, regime }
 *   plages         [{ code, id_contrainte }]  plages déclarées qui touchent la séance (moteur MOT-13b)
 *   salle          { id_salle, id_campus, disponible, capacite_max, type_salle, equipements } ou null
 *   capacite       { limite, admis, exces, exces_pct }  évaluation de la salle pour l'effectif
 *   effectif, composante ({ type, type_salle_requis, equipements_requis, modalite } ou null)
 *   enseignants    [id]  ceux que la séance occupe (titulaire, puis co-enseignants)
 *   groupesOccupes Set  groupes que la séance occupe (hiérarchie et mutualisation comprises)
 *   lignees        [{ feuille, lignee: [id] }]  pour les heures par jour des étudiants
 *   autres         [{ id_affectation, heure_debut, heure_fin, id_salle, salle: { id_campus } ou null,
 *                     enseignants: [id], groupes: [id] }]  séances actives du jour, la séance exclue
 *   occupations    [{ source, id, heure_debut, heure_fin, salles, personnes, groupes }]  réservations, examens
 *   trajets        { "<campus départ>|<campus arrivée>": minutes }  (voir `pairesDeTrajet`)
 *   maxHeures      { groupe, enseignant }  en heures
 *   groupe         { id_filiere, annee, niveau }, evenements (bloquants du jour)
 *   personnes      [{ id_user, disponible, preference, plafond, minutesSemaine }]
 *   equipe         [id] de l'équipe pédagogique, ou null sans enseignement
 *
 * Chaque violation : `{ code, bloquant, … références, faits }`. Les références sont celles de
 * `validerAffectation` ; `faits` porte ce qu'il faut pour écrire le texte et la preuve, jamais de texte.
 */
import { reglesCalendrier, reglesEvenements, reglesIntrouvables, reglesPlages } from "./calendrier.js";
import { reglesEnseignants, reglesEquipe, reglesHeuresParJour, reglesTrajet } from "./charges.js";
import { conflitsSur } from "./conflits.js";
import { reglesSalle } from "./salle.js";

/** Évalue toutes les règles sur un contexte lu. @returns {object[]} violations, dans l'ordre */
export const evaluerRegles = (c) => {
    if (c.manquants?.length) return reglesIntrouvables(c.manquants);
    return [
        ...reglesCalendrier(c),
        ...reglesPlages(c),
        ...reglesSalle(c),
        ...conflitsSur({
            creneau: c.creneau,
            idSalle: c.salle?.id_salle,
            enseignants: c.enseignants,
            groupesOccupes: c.groupesOccupes,
            seances: c.autres,
            occupations: c.occupations,
        }),
        ...reglesTrajet(c),
        ...reglesHeuresParJour(c),
        ...reglesEvenements(c),
        ...reglesEnseignants(c),
        ...reglesEquipe(c),
    ];
};
