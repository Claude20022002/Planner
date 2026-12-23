/**
 * Suivi d'une génération pendant le calcul (EDT-11) : la meilleure solution que le moteur tient à cet
 * instant, lue dans l'état qu'il rend toutes les deux secondes. L'écran d'attente l'affiche
 * (« 382 séances placées sur 412 ») ; le rapport final ne la lit pas.
 */

/**
 * Séances de la semaine type placées dans la solution courante, sur `aPlacer` ; `epinglees` : les
 * leçons déjà fixées, que le moteur rend aussi. Deux moteurs, deux lectures :
 * - le noyau donne `nombreNonPlacees`, déjà vérifié sans conflit ;
 * - Timefold donne chaque leçon (`creneauId` nul si elle n'est pas placée) et `dur`, ses conflits :
 *   on ne compte que si la solution courante n'en a aucun, sinon le nombre compterait des séances
 *   en conflit, que le déploiement écarte.
 * `null` tant que l'état n'en dit rien : avant la première solution sans conflit.
 */
export const solutionEnCours = (etat, { aPlacer, epinglees = 0 }) => {
    if (!etat || !Number.isFinite(aPlacer) || aPlacer <= 0) return null;
    let placees;
    if (Number.isFinite(etat.nombreNonPlacees)) placees = aPlacer - etat.nombreNonPlacees;
    else if (etat.dur === 0 && Array.isArray(etat.lecons) && etat.lecons.length) {
        placees = etat.lecons.filter((l) => l.creneauId != null).length - epinglees;
    } else return null;
    return { placees: Math.min(aPlacer, Math.max(0, placees)), a_placer: aPlacer };
};
