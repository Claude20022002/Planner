/**
 * Attente d'un écran, seuils de Planner (RI-35, skill `conception-mobile`, § 4) :
 *  - moins de 1 s : rien du tout, une attente courte ne se signale pas ;
 *  - au-delà : le squelette de la forme finale, aux mêmes dimensions, pour que rien ne saute à l'arrivée.
 */

/** En deçà, l'écran ne montre rien */
export const DELAI_SQUELETTE_MS = 1000;

/** Au-delà, l'attente est longue : la progression prend le relais (plan #450, § 4.3) */
export const DELAI_PROGRESSION_MS = 10000;

/**
 * Le squelette se montre-t-il ? Vrai seulement si l'écran attend encore et que le seuil est dépassé.
 * @param {boolean} enAttente l'écran attend ses données
 * @param {number} ecouleMs temps d'attente déjà écoulé
 */
export const doitMontrerSquelette = (enAttente, ecouleMs) => Boolean(enAttente) && ecouleMs >= DELAI_SQUELETTE_MS;

/** L'attente dure-t-elle assez pour que la progression et « Arrêter » prennent le relais ? */
export const doitMontrerProgression = (enAttente, ecouleMs) => Boolean(enAttente) && ecouleMs >= DELAI_PROGRESSION_MS;