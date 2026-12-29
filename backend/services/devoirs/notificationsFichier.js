/**
 * Notifications des devoirs fichier (COU-02, lot c).
 * Mêmes titres que les devoirs-quiz : « Nouveau devoir », « Devoir corrigé ».
 * Rien n'est écrit tant que DEVOIRS_FICHIER_ACTIFS est éteint.
 * Une seule par étudiant : à la création, à la validation sans note (COU-18) et à la première note ; puis une à chaque délai donné (lot 2).
 */
import { Cours } from "../../models/index.js";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { creerNotification, creerNotificationsMultiples } from "../../utils/notificationHelper.js";
import { devoirsFichierActifs } from "./fichierActif.js";

const lienDe = (id) => `/jeux/devoirs-fichier/${id}`;

const ecrire = (date) => new Date(date).toLocaleString("fr-FR", { timeZone: FUSEAU_ECOLE, dateStyle: "short", timeStyle: "short" });

/** Une notification par étudiant visé. Rend le nombre écrit. */
export const notifierNouveauDevoirFichier = async (devoir, idUsers) => {
    if (!devoirsFichierActifs()) return 0;
    const ids = [...new Set(idUsers)];
    if (!ids.length) return 0;
    const cours = await Cours.findByPk(devoir.id_cours, { attributes: ["nom_cours"] });
    await creerNotificationsMultiples({
        id_users: ids,
        titre: "Nouveau devoir",
        message: `${devoir.titre} (${cours?.nom_cours ?? "cours"}). À rendre avant le ${ecrire(devoir.date_limite)}.`,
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

/** Copies validées sans note (COU-18) : une notification par étudiant. Rend le nombre écrit. */
export const notifierCopiesValidees = async (devoir, idUsers) => {
    if (!devoirsFichierActifs() || !idUsers.length) return 0;
    await creerNotificationsMultiples({
        id_users: idUsers,
        titre: "Devoir corrigé",
        message: `${devoir.titre} : validé, sans note.`,
        type_notification: "info",
        lien: lienDe(devoir.id_devoir),
    });
    return idUsers.length;
};

/** Plus de temps pour toute la classe. Rend le nombre écrit. */
export const notifierPlusDeTemps = async (devoir, { limite, fermeture }, idUsers) => {
    if (!devoirsFichierActifs()) return 0;
    const ids = [...new Set(idUsers)];
    if (!ids.length) return 0;
    const fin = fermeture && fermeture > limite ? ` Dépôt possible jusqu'au ${ecrire(fermeture)}.` : "";
    await creerNotificationsMultiples({
        id_users: ids,
        titre: "Plus de temps pour un devoir",
        message: `${devoir.titre}. À rendre avant le ${ecrire(limite)}.${fin}`,
        type_notification: "info",
        lien: lienDe(devoir.id_devoir),
    });
    return ids.length;
};

/** Délai d'un étudiant : lui seul est prévenu. */
export const notifierDelaiAccorde = async (devoir, idUser, jusquAu) => {
    if (!devoirsFichierActifs()) return 0;
    await creerNotification({
        id_user: idUser,
        titre: "Délai accordé",
        message: `${devoir.titre}. Vous avez jusqu'au ${ecrire(jusquAu)}.`,
        type_notification: "info",
        lien: lienDe(devoir.id_devoir),
    });
    return 1;
};
