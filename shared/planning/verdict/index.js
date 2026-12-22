/**
 * Verdict du studio de planification (EDT-09) : un seul évaluateur pour le navigateur et le serveur.
 * Il ne lit jamais la base. `evaluerRegles` rend toutes les violations de `validerAffectation`,
 * qui l'appelle après ses lectures ; `evaluer` rend, sur un jeu de la semaine indexé, les conflits
 * que le studio réajuste au survol. Les textes ne sont pas ici (catalogue d'EDT-03, messages du serveur).
 */
import { indexerJeu } from "./jeu.js";
import { conflitsDeLaSeance, conflitsSur, CODES_CONFLIT } from "./conflits.js";

export { indexerJeu, STATUTS_ACTIFS, seChevauchent, minutes, duree, jourDe } from "./jeu.js";
export { conflitsDeLaSeance, conflitsSur, CODES_CONFLIT };
export { evaluerRegles } from "./regles.js";
export { evenementConcerne, anneeDuNiveau } from "./calendrier.js";
export { pairesDeTrajet } from "./charges.js";

/** Verdict d'une pose : « possible » sans violation, « possible_mais » si rien ne bloque, sinon « impossible ». */
export const verdictDe = (violations) => {
    if (violations.some((v) => v.bloquant)) return "impossible";
    return violations.length ? "possible_mais" : "possible";
};

/**
 * Évalue une pose sur un jeu déjà indexé (le cas du survol : un index, des milliers d'appels).
 * @returns {{ verdict: string, violations: object[] }}
 */
export const evaluer = (index, seance) => {
    const violations = conflitsDeLaSeance(index, seance);
    return { verdict: verdictDe(violations), violations };
};

/** Raccourci pour un appel isolé : indexe le jeu puis évalue. */
export const evaluerSurJeu = (jeu, seance) => evaluer(indexerJeu(jeu), seance);
