/**
 * Interrupteur des règles de dépôt (COU-17), éteint par défaut : seule la valeur « true » l'ouvre.
 * Éteint, on ne crée ni ne change une règle ; une règle déjà posée reste lue et appliquée.
 * Le drapeau des écrans est REGLES_DEPOT_ACTIVES, dans shared/fonctions.js : les deux s'ouvrent ensemble.
 */
import { ErreurMetier } from "../planning/enseignements.js";

/** Lu à chaque appel, pour qu'un test puisse fermer puis rouvrir. */
export const reglesDepotActives = () => process.env.REGLES_DEPOT_ACTIVES === "true";

/** Refus 503 tant que les règles de dépôt sont fermées. */
export const exigerReglesDepotActives = () => {
    if (!reglesDepotActives()) throw new ErreurMetier("Les règles de dépôt sont indisponibles pour le moment", 503, "REGLES_DEPOT_FERMEES");
};
