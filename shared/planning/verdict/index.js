/**
 * Verdict du studio de planification (EDT-09) : un seul évaluateur pour le navigateur et le serveur.
 * Il ne lit jamais la base. `evaluerRegles` rend toutes les violations de `validerAffectation`,
 * qui l'appelle après ses lectures ; `evaluer` rend, sur un jeu de la semaine indexé, les conflits
 * que le studio réajuste au survol. Les textes ne sont pas ici (catalogue d'EDT-03, messages du serveur).
 */
import { indexerJeu } from "./jeu.js";
import { evaluer } from "./conflits.js";

export { indexerJeu, STATUTS_ACTIFS, seChevauchent, minutes, duree, jourDe } from "./jeu.js";
export { conflitsDeLaSeance, conflitsSur, CODES_CONFLIT, evaluer, verdictDe } from "./conflits.js";
export { evaluerGrille } from "./grille.js";
export { evaluerRegles } from "./regles.js";
export { evenementConcerne, anneeDuNiveau } from "./calendrier.js";
export { pairesDeTrajet } from "./charges.js";
export { evaluerCapaciteSalle } from "./capacite.js";
export { concerne, plagesDuMoment, plagesVisees, groupesVises } from "./plages.js";
export { contexteDePose, evaluerPose } from "./contexte.js";

/** Raccourci pour un appel isolé : indexe le jeu puis évalue. */
export const evaluerSurJeu = (jeu, seance) => evaluer(indexerJeu(jeu), seance);
