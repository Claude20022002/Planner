/**
 * Interrupteur des justificatifs d'absence (VSC-03a, plan, question 15). Éteint par défaut : seule la
 * valeur « true » de JUSTIFICATIFS_ACTIFS l'ouvre, et le chef ne l'ouvre qu'avec son accord écrit et
 * la liste de contrôle d'activation du plan (§ 9). Éteint, les routes répondent 404 comme si elles
 * n'existaient pas. Le drapeau du site et du téléphone (shared/fonctions.js) viendra avec leurs lots.
 */

/** Lu à chaque appel, pour qu'un test puisse fermer puis rouvrir. */
export const justificatifsActifs = () => process.env.JUSTIFICATIFS_ACTIFS === "true";

/** Middleware : 404 tant que la fonction est éteinte. */
export const exigerJustificatifsActifs = (req, res, next) => {
    if (justificatifsActifs()) return next();
    return res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });
};
