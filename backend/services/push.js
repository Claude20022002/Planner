import { Expo } from "expo-server-sdk";
import { Op } from "sequelize";
import { Notification, PushToken, Users } from "../models/index.js";
import { lireAvisPerdus } from "../../shared/cours/avisPerdus.js";
import { sansNotificationsDeDevoirs } from "./quiz/devoirsActifs.js";

/**
 * Notifications push de l'application mobile (phase D3), par le service Expo (qui relaie à FCM
 * pour Android). Chaque Notification créée dans Planner part aussi en push vers les appareils
 * du destinataire. Un jeton signalé « DeviceNotRegistered » (application désinstallée) est
 * supprimé. EXPO_ACCESS_TOKEN active la « sécurité renforcée » d'Expo : sans lui, quiconque
 * connaît un jeton d'appareil peut lui envoyer un push ; avec lui, seul Planner le peut.
 *
 * Contenu (QUA-10, EP-13) : par défaut, un texte générique, le même pour toutes les notifications,
 * et le lien interne (un numéro et un nom d'écran) ; le texte complet se lit dans l'application,
 * servi par Planner. Expo ne reçoit le titre et le message que si l'installation le demande :
 * PUSH_CONTENU=complet. Le champ badge est le nombre de non lues du compte, compté à l'envoi
 * avec le même filtre que la liste : un total, pas un ajout, et pas un nom ni un motif.
 *
 * Exception (COU-20, avenant 1, accord du chef du 2 janv. 2027) : « Des étudiants sont perdus » part avec sa
 * phrase, sans nom, nombre ni cours, car le prof ne peut pas ouvrir l'application pour comprendre. Cet avis
 * est silencieux : il arrive en plein cours.
 */

export const TEXTE_PERDUS = "Des étudiants sont perdus dans votre cours.";
export const TEXTE_GENERIQUE = "Nouvelle alerte. Ouvrez l'application pour la lire.";

/** Mode du contenu des push : « complet » seulement s'il est demandé ; toute autre valeur donne « generique ». */
export const modeContenuPush = () => (process.env.PUSH_CONTENU === "complet" ? "complet" : "generique");

/** Titre et texte qui partent chez Expo : ceux de la notification, ou le texte générique. */
export const contenuPush = ({ titre, message, lien }, mode, produit) =>
    mode === "complet" ? { titre: String(titre).slice(0, 120), message: String(message ?? "").slice(0, 240) } : { titre: produit, message: lireAvisPerdus(lien) ? TEXTE_PERDUS : TEXTE_GENERIQUE };

let client = null;
const clientPush = () => {
    client ??= new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN || undefined });
    return client;
};

/** Pour les tests : remplace le client Expo (null rétablit le vrai). */
export const definirClientPush = (fauxClient) => {
    client = fauxClient;
};

const actif = () => process.env.PUSH_DISABLED !== "true" && (process.env.NODE_ENV !== "test" || client !== null);

export class JetonPushInvalide extends Error {
    constructor() {
        super("Jeton de notification invalide");
        this.status = 400;
    }
}

/*
 * File d'envoi : les notifications créées ensemble (un report prévient tout un groupe) partent
 * en un seul appel à Expo, regroupées par contenu, 100 ms après la première.
 */
let file = [];
let minuterie = null;
let envoiEnCours = Promise.resolve();

const viderFile = () => {
    const lot = file;
    file = [];
    minuterie = null;
    const parContenu = new Map();
    for (const { idUser, contenu } of lot) {
        const cle = JSON.stringify(contenu);
        if (!parContenu.has(cle)) parContenu.set(cle, { contenu, ids: new Set() });
        parContenu.get(cle).ids.add(idUser);
    }
    envoiEnCours = envoiEnCours.then(() => Promise.all([...parContenu.values()].map(({ contenu, ids }) => envoyerPush([...ids], contenu))));
    return envoiEnCours;
};

/** Ajoute une notification à la file d'envoi (appelé à chaque Notification créée). */
export const planifierPush = (idUser, contenu) => {
    if (!actif()) return;
    file.push({ idUser, contenu });
    minuterie ??= setTimeout(viderFile, 100);
};

/** Pour les tests : envoie tout de suite ce qui attend, et attend la fin des envois. */
export const attendreFilePush = async () => {
    if (minuterie) {
        clearTimeout(minuterie);
        await viderFile();
    }
    await envoiEnCours;
};

/** Enregistre le jeton de l'appareil pour le compte connecté (il quitte un éventuel autre compte). */
export const enregistrerJeton = async (idUser, token, plateforme = "android") => {
    if (typeof token !== "string" || token.length > 255 || !Expo.isExpoPushToken(token)) throw new JetonPushInvalide();
    if (!["android", "ios"].includes(plateforme)) throw new JetonPushInvalide();
    const existant = await PushToken.findOne({ where: { token } });
    if (existant) {
        await existant.update({ id_user: idUser, plateforme });
        return existant;
    }
    return PushToken.create({ id_user: idUser, token, plateforme });
};

/** Supprime le jeton de l'appareil, seulement s'il appartient au compte connecté. */
export const supprimerJeton = async (idUser, token) => PushToken.destroy({ where: { id_user: idUser, token } });

/**
 * Nombre de notifications non lues par compte, au moment de l'envoi.
 * Même filtre que GET /notifications/user/:id/non-lues : les devoirs masqués ne comptent pas.
 * Deux notifications parties ensemble portent ce total, celui d'après les deux écritures.
 */
const nombresNonLues = async (idUsers) => {
    const lignes = await Notification.count({
        where: sansNotificationsDeDevoirs({ id_user: { [Op.in]: idUsers }, lue: false }),
        group: ["id_user"],
    });
    const liste = Array.isArray(lignes) ? lignes : [];
    return new Map(liste.map((ligne) => [Number(ligne.id_user), ligne.count]));
};

/**
 * Envoie un push aux appareils des utilisateurs (comptes actifs seulement).
 * N'échoue jamais : une notification reste créée même si Expo est injoignable.
 * Chaque jeton reçoit le badge de son compte, qui peut différer de celui du voisin.
 */
export const envoyerPush = async (idUsers, { titre, message, lien = null }) => {
    if (!actif() || !idUsers.length) return { envoyes: 0 };
    try {
        const silencieux = lireAvisPerdus(lien) !== null;
        let ttl;
        if (silencieux) {
            // Entre la file et l'envoi, le cours a pu finir. Chargé à l'appel, comme l'identité plus bas
            const { ids, reste_s } = await (await import("./cours/avisPerdus.js")).destinatairesActuels(lien, idUsers);
            if (!ids.length) return { envoyes: 0 };
            idUsers = ids;
            ttl = reste_s;
        }
        const jetons = await PushToken.findAll({
            where: { id_user: { [Op.in]: idUsers } },
            include: [{ model: Users, as: "user", attributes: [], where: { actif: true } }],
        });
        if (!jetons.length) return { envoyes: 0 };
        const mode = modeContenuPush();
        // Chargé à l'appel, comme les modèles : l'identité lit la base
        const produit = mode === "complet" ? null : await (await import("./etablissement/identite.js")).nomProduit();
        const texte = contenuPush({ titre, message, lien }, mode, produit);
        const nombres = await nombresNonLues(idUsers);
        const messages = jetons.map((j) => ({
            to: j.token,
            sound: silencieux ? null : "default",
            title: texte.titre,
            body: texte.message,
            data: lien ? { lien } : {},
            badge: nombres.get(Number(j.id_user)) ?? 0,
            channelId: silencieux ? "cours" : "planning",
            ...(ttl ? { ttl } : {}),
        }));
        const expo = clientPush();
        const tickets = [];
        for (const lot of expo.chunkPushNotifications(messages)) {
            tickets.push(...(await expo.sendPushNotificationsAsync(lot)));
        }
        // Appareils désinscrits : leurs jetons ne servent plus
        const morts = tickets.map((t, i) => (t.status === "error" && t.details?.error === "DeviceNotRegistered" ? messages[i].to : null)).filter(Boolean);
        if (morts.length) await PushToken.destroy({ where: { token: morts } });
        return { envoyes: tickets.filter((t) => t.status === "ok").length, supprimes: morts.length };
    } catch (error) {
        console.error("[push] envoi impossible :", error.message);
        return { envoyes: 0, erreur: error.message };
    }
};
