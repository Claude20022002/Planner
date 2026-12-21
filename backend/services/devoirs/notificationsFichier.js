/**
 * Notifications des devoirs fichier (COU-02, lot c).
 * Mêmes titres que les devoirs-quiz : « Nouveau devoir », « Devoir corrigé ».
 * Rien n'est écrit tant que DEVOIRS_FICHIER_ACTIFS est éteint.
 * Une seule par étudiant : à la création, et à la première note.
 */
import { Cours } from "../../models/index.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { creerNotification, creerNotificationsMultiples } from "../../utils/notificationHelper.js";
import { devoirsFichierActifs } from "./fichierActif.js";

const lienDe = (id) => `/jeux/devoirs-fichier/${id}`;

/** Une notification par étudiant visé. Rend le nombre écrit. */
export const notifierNouveauDevoirFichier = async (devoir, idUsers) => {
    if (!devoirsFichierActifs()) return 0;
    const ids = [...new Set(idUsers)];
    if (!ids.length) return 0;
    const cours = await Cours.findByPk(devoir.id_cours, { attributes: ["nom_cours"] });
    const quand = new Date(devoir.date_limite).toLocaleString("fr-FR", { timeZone: FUSEAU_ECOLE, dateStyle: "short", timeStyle: "short" });
    await creerNotificationsMultiples({
        id_users: ids,
        titre: "Nouveau devoir",
        message: `${devoir.titre} (${cours?.nom_cours ?? "cours"}). À rendre avant le ${quand}.`,
        type_notification: "info",
        lien: lienDe(devoir.id_devoir),
    });
    return ids.length;
};

/** Une notification à la première note. Une note déjà posée n'est pas rappelée ici. */
export const notifierDevoirCorrige = async (devoir, idUser, note) => {
    if (!devoirsFichierActifs()) return 0;
    await creerNotification({
        id_user: idUser,
        titre: "Devoir corrigé",
        message: `${devoir.titre} : ${note}/20.`,
        type_notification: "info",
        lien: lienDe(devoir.id_devoir),
    });
    return 1;
};
