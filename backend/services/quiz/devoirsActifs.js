/**
 * Interrupteur des devoirs côté serveur (lot D-2). L'école ne fait pour le moment que des jeux
 * pédagogiques : les devoirs sont fermés, sans que leur code ni leurs tables soient retirés, car
 * ils pourront revenir. Le site et l'application ont leur propre interrupteur (shared/fonctions.js,
 * lot D-1) : les deux se rallument ensemble.
 */

import { Op } from "sequelize";
import { devoirsFichierActifs } from "../devoirs/fichierActif.js";

/** Message rendu par une route de devoir quand les devoirs sont fermés. */
export const MESSAGE_DEVOIRS_FERMES = "Les devoirs sont indisponibles pour le moment";

/**
 * Lu à chaque appel, et non au chargement du module, pour qu'un test puisse fermer puis rouvrir
 * les devoirs. Éteint par défaut : seule la valeur « true » les ouvre.
 * @returns {boolean} vrai si les devoirs sont ouverts (DEVOIRS_ACTIFS=true)
 */
export const devoirsActifs = () => process.env.DEVOIRS_ACTIFS === "true";

// Titres partagés par les quiz et les devoirs fichier (Nouveau devoir, Devoir corrigé).
const TITRES_DEVOIRS = ["Nouveau devoir", "Devoir corrigé"];

/**
 * Filtre d'une liste de notifications. Ces titres sont masqués seulement quand les deux
 * drapeaux sont éteints (décision du 11 octobre 2026 pour les quiz ; COU-02 pour le fichier).
 * Le fichier peut être ouvert pendant que le quiz reste fermé : les notifications restent lisibles.
 * Rien n'est supprimé : elles reviennent quand un des deux drapeaux s'ouvre.
 */
export const sansNotificationsDeDevoirs = (where) =>
    (devoirsActifs() || devoirsFichierActifs() ? where : { ...where, titre: { [Op.notIn]: TITRES_DEVOIRS } });

/** Middleware : répond 503 « indisponible » tant que les devoirs sont fermés, laisse passer sinon. */
export const exigerDevoirsActifs = (req, res, next) => {
    if (devoirsActifs()) return next();
    return res.status(503).json({ message: MESSAGE_DEVOIRS_FERMES, error: MESSAGE_DEVOIRS_FERMES, code: "DEVOIRS_FERMES" });
};
