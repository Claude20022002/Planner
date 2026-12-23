/**
 * Interrupteur des devoirs avec fichier (COU-02, question 1). Distinct de DEVOIRS_ACTIFS,
 * qui ne couvre que les quiz ClassQuiz. Éteint par défaut : seule la valeur « true » l'ouvre.
 * Le drapeau du site (shared/fonctions.js) est le lot c ; ici, seule la variable d'environnement.
 */

/** Message rendu par une route de devoir fichier quand l'interrupteur est éteint. */
export const MESSAGE_DEVOIRS_FICHIER_FERMES = "Les devoirs avec fichier sont indisponibles pour le moment";

/** Lu à chaque appel, pour qu'un test puisse fermer puis rouvrir. */
export const devoirsFichierActifs = () => process.env.DEVOIRS_FICHIER_ACTIFS === "true";

/** Middleware : 503 tant que les devoirs fichier sont fermés. */
export const exigerDevoirsFichierActifs = (req, res, next) => {
    if (devoirsFichierActifs()) return next();
    const message = MESSAGE_DEVOIRS_FICHIER_FERMES;
    return res.status(503).json({ message, error: message, code: "DEVOIRS_FICHIER_FERMES" });
};
