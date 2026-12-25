// Rôle : routes des notifications (/api/notifications) : lire, marquer comme lues ou supprimer les notifications du compte.
import express from "express";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit, exigerSoi } from "../middleware/habilitationMiddleware.js";
import {
    getNotificationById,
    deleteNotification,
    getNotificationsByUser,
    getNotificationsNonLuesByUser,
    marquerNotificationCommeLue,
    marquerToutesCommeLues,
    marquerListeCommeLue,
} from "../controllers/notificationController.js";

/**
 * Notifications d'un compte (ADM-01, annexe R235 à R240) : chacun ne lit et ne modifie que les
 * siennes. L'administrateur système ne lit plus celles des autres (moindre privilège) : la lecture
 * passe par `compte.soi`, la modification par `notifications.soi`, et `exigerSoi` ferme
 * l'identifiant d'un autre compte (403 `DROIT_REQUIS`). Une notification d'autrui reste un 404,
 * dans le contrôleur, pour ne pas révéler son existence.
 */
const router = express.Router();

const lire = [authenticateToken, exigerDroit("compte.soi")];
const modifier = [authenticateToken, exigerDroit("notifications.soi")];

// Routes "par utilisateur" avant "/:id" pour éviter les collisions
router.get("/user/:id_user", ...lire, exigerSoi("id_user"), getNotificationsByUser);
router.get("/user/:id_user/non-lues", ...lire, exigerSoi("id_user"), getNotificationsNonLuesByUser);
router.patch("/user/:id_user/tout-lire", ...modifier, exigerSoi("id_user"), marquerToutesCommeLues);

// Avant "/:id" : « lire » n'est pas un identifiant. Le compte est celui de la session.
router.patch("/lire", ...modifier, marquerListeCommeLue);

// Pas de création ni de liste globale à la main : le serveur crée les notifications, et
// l'administration écrit par les annonces
router.get("/:id", ...lire, getNotificationById);
router.patch("/:id/lire", ...modifier, marquerNotificationCommeLue);
router.delete("/:id", ...modifier, deleteNotification);

export default router;
