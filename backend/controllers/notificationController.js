import { Op } from "sequelize";
import { Notification } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { purgerAvisPerdus } from "../services/cours/avisPerdus.js";
import { sansNotificationsDeDevoirs } from "../services/quiz/devoirsActifs.js";

/**
 * Contrôleur des notifications.
 * Un utilisateur ne voit et ne modifie que ses propres notifications. Elles sont créées par le
 * serveur (changements de séance, devoirs, appel…) ; pour écrire aux étudiants ou aux
 * enseignants, l'administration passe par les annonces.
 * Les listes renvoient des tableaux simples (contrat existant du frontend).
 */


const notFound = (res) => res.status(404).json({ message: "Notification non trouvée" });

/**
 * Charge la notification si elle appartient à l'utilisateur courant.
 * Renvoie null (avec la réponse déjà envoyée) sinon. Une notification d'autrui répond 404
 * plutôt que 403 pour ne pas révéler son existence (ADM-01, annexe R238 à R240 : l'administrateur
 * système lui-même ne lit plus celles des autres, moindre privilège).
 */
const findOwnedNotification = async (req, res) => {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification || notification.id_user !== req.user.id_user) {
        notFound(res);
        return null;
    }
    return notification;
};

// 🔍 Une notification (propriétaire seulement)
export const getNotificationById = asyncHandler(async (req, res) => {
    const notification = await findOwnedNotification(req, res);
    if (notification) res.json(notification);
});

// 🗑️ Supprimer une notification (propriétaire seulement)
export const deleteNotification = asyncHandler(async (req, res) => {
    const notification = await findOwnedNotification(req, res);
    if (!notification) return;

    await notification.destroy();
    res.json({ message: "Notification supprimée avec succès" });
});

// Historique affiché : les plus récentes seulement (chaque changement de séance en crée une,
// la liste grandirait sans fin). Les non lues restent toutes renvoyées : le badge les compte.
const HISTORIQUE_MAX = 200;

// 🔍 Notifications d'un utilisateur (propriétaire, contrôlé par la route)
export const getNotificationsByUser = asyncHandler(async (req, res) => {
    await purgerAvisPerdus(new Date(), req.params.id_user);
    const notifications = await Notification.findAll({
        where: sansNotificationsDeDevoirs({ id_user: req.params.id_user }),
        order: [["date_envoi", "DESC"], ["id_notification", "DESC"]],
        limit: HISTORIQUE_MAX,
    });
    res.json(notifications);
});

// 🔍 Notifications non lues d'un utilisateur (propriétaire, contrôlé par la route)
export const getNotificationsNonLuesByUser = asyncHandler(async (req, res) => {
    await purgerAvisPerdus(new Date(), req.params.id_user);
    const notifications = await Notification.findAll({
        where: sansNotificationsDeDevoirs({ id_user: req.params.id_user, lue: false }),
        order: [["date_envoi", "DESC"]],
    });
    res.json(notifications);
});

// ✅ Marquer une notification comme lue (propriétaire)
export const marquerNotificationCommeLue = asyncHandler(async (req, res) => {
    const notification = await findOwnedNotification(req, res);
    if (!notification) return;

    await notification.update({ lue: true });
    res.json(notification);
});

// ✅ Marquer toutes les notifications d'un utilisateur comme lues (propriétaire)
export const marquerToutesCommeLues = asyncHandler(async (req, res) => {
    const [updated] = await Notification.update(
        { lue: true },
        { where: { id_user: req.params.id_user, lue: false } }
    );
    res.json({ message: "Notifications marquées comme lues", updated });
});

// Plafond d'une lecture groupée (question 5). Au-delà, 400 : l'application renvoie le reste.
const MAX_IDENTIFIANTS_LUS = 100;

/**
 * Entiers du corps, ou null si la liste est vide, trop longue ou mal formée.
 * Un objet n'est jamais transmis à la requête.
 */
const identifiantsALire = (corps) => {
    const ids = corps?.ids;
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_IDENTIFIANTS_LUS) return null;
    if (!ids.every((id) => Number.isInteger(id))) return null;
    return ids;
};

// Marque comme lues les notifications du compte de la session (pas celles d'un autre compte).
// La réponse est le nombre de lignes changées, sans citer les identifiants ignorés.
export const marquerListeCommeLue = asyncHandler(async (req, res) => {
    const ids = identifiantsALire(req.body);
    if (!ids) return res.status(400).json({ message: "Liste d'identifiants invalide" });

    const [marquees] = await Notification.update(
        { lue: true },
        { where: { id_notification: { [Op.in]: ids }, id_user: req.user.id_user, lue: false } }
    );
    res.json({ marquees });
});
