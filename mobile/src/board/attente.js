/**
 * Attente d'un écran, seuils de Planner (RI-35, skill `conception-mobile` § 4) :
 *  - moins de 1 s : rien du tout ;
 *  - de 1 à 10 s : un indicateur, et pour une liste ou un écran entier un squelette de la forme
 *    finale (mêmes dimensions, rien ne saute à l'arrivée) ;
 *  - plus de 10 s : une progression et « Arrêter ».
 */

/** En deçà, l'écran ne montre rien : une attente courte ne se signale pas */
export const DELAI_SQUELETTE_MS = 1000;

/** Au-delà, l'attente est longue : la progression et « Arrêter » prennent le relais */
export const DELAI_PROGRESSION_MS = 10000;

/**
 * Le squelette se montre-t-il ? Vrai seulement si l'écran charge encore et que l'attente a déjà
 * dépassé le seuil.
 * @param {boolean} chargement l'écran attend des données
 * @param {number} ecouleMs temps d'attente déjà écoulé
 */
export const doitMontrerSquelette = (chargement, ecouleMs) => Boolean(chargement) && ecouleMs >= DELAI_SQUELETTE_MS;
