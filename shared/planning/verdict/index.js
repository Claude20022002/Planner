/**
 * Verdict du studio de planification (EDT-09) : un seul évaluateur pour le navigateur et le serveur.
 * Il lit un jeu de données (jamais la base) et rend les violations avec les codes de
 * `validerAffectation`. Étape 1 : les trois conflits que le studio réajuste ; les autres codes
 * suivent, puis `validerAffectation` appellera ce module (refonte après la fusion d'EDT-03).
 */
import { indexerJeu } from "./jeu.js";
import { conflitsDeLaSeance, CODES_CONFLIT } from "./conflits.js";

export { indexerJeu, STATUTS_ACTIFS, seChevauchent, minutes } from "./jeu.js";
export { conflitsDeLaSeance, CODES_CONFLIT };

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
