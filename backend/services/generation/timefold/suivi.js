/**
 * Suivi d'une génération pendant le calcul (EDT-11) : la meilleure solution que le moteur tient à cet
 * instant, lue dans l'état qu'il rend toutes les deux secondes. L'écran d'attente l'affiche
 * (« 382 séances placées sur 412 ») ; le rapport final ne la lit pas.
 */

/**
 * Séances de la semaine type placées dans la solution courante, sur `aPlacer`.
 * `null` tant que l'état n'en dit rien : avant la première solution, ou quand le relais Timefold
 * répond sans `nombreNonPlacees`.
 */
export const solutionEnCours = (etat, aPlacer) => {
    const nonPlacees = etat?.nombreNonPlacees;
    if (!Number.isFinite(nonPlacees) || !Number.isFinite(aPlacer) || aPlacer <= 0) return null;
    const placees = Math.min(aPlacer, Math.max(0, aPlacer - nonPlacees));
    return { placees, a_placer: aPlacer };
};
