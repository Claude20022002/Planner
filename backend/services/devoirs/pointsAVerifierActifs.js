/**
 * Interrupteur des points à vérifier (COU-17), éteint par défaut : seule la valeur « true » l'ouvre.
 * Éteint, on n'en écrit ni n'en change ; les points déjà écrits restent lus.
 * Le drapeau des écrans est POINTS_A_VERIFIER_ACTIFS, dans shared/fonctions.js : les deux s'ouvrent ensemble.
 */
import { ErreurMetier } from "../planning/enseignements.js";

/** Lu à chaque appel, pour qu'un test puisse fermer puis rouvrir. */
export const pointsAVerifierActifs = () => process.env.POINTS_A_VERIFIER_ACTIFS === "true";

/** Refus 503 tant que les points à vérifier sont fermés. */
export const exigerPointsAVerifierActifs = () => {
    if (!pointsAVerifierActifs()) throw new ErreurMetier("Les points à vérifier sont indisponibles pour le moment", 503, "POINTS_A_VERIFIER_FERMES");
};
