/**
 * « Nouveau questionnaire » (QJE-14c, § 4.6 ; QJE-14, réponses 20 et 22) : aux étudiants de la classe,
 * au plus trois par jour civil et par étudiant, tous auteurs confondus. Au-delà, le questionnaire
 * paraît dans « À remplir » sans notification, et l'auteur apprend combien n'ont pas été prévenus.
 */
import { Op } from "sequelize";
import { FUSEAU_ECOLE } from "../../config/fuseau.js";
import { Cours, Notification } from "../../models/index.js";
import { creerNotificationsMultiples } from "../../utils/notificationHelper.js";
import { bornesJourCivil } from "../annonces/plafondEmail.js";
import { etudiantsDuGroupe } from "./classeQuestionnaire.js";

export const TITRE_NOTIFICATION = "Nouveau questionnaire";
export const PLAFOND_PAR_JOUR = 3;

/**
 * Espace de la classe : un lien que les versions installées de l'application savent ouvrir. Sans
 * module, la page Quiz, où le questionnaire est aussi listé.
 */
const lienDe = (session) => (session.id_cours ? `/mes-cours/${session.id_cours}/${session.id_groupe}` : "/quiz");

const dejaPrevenus = async (ids, maintenant) => {
    const { debut } = bornesJourCivil(maintenant, FUSEAU_ECOLE);
    const lignes = await Notification.count({ where: { id_user: ids, titre: TITRE_NOTIFICATION, date_envoi: { [Op.gte]: debut } }, group: ["id_user"] });
    return new Map(lignes.map((l) => [Number(l.id_user), Number(l.count)]));
};

/**
 * Prévient la classe d'un questionnaire déjà enregistré. Un échec ne remonte pas : la passation est
 * ouverte, et une erreur ferait recommencer l'enseignant, qui l'ouvrirait deux fois.
 * @returns {Promise<{ prevenus: number, non_prevenus: number, echec?: true }>}
 */
export const prevenirLaClasse = async (session, maintenant = new Date()) => {
    let ids = [];
    try {
        ids = await etudiantsDuGroupe(session.id_groupe);
        if (!ids.length) return { prevenus: 0, non_prevenus: 0 };
        const compte = await dejaPrevenus(ids, maintenant);
        const retenus = ids.filter((id) => (compte.get(id) ?? 0) < PLAFOND_PAR_JOUR);
        const cours = session.id_cours ? await Cours.findByPk(session.id_cours, { attributes: ["nom_cours"], raw: true }) : null;
        await creerNotificationsMultiples({
            id_users: retenus,
            titre: TITRE_NOTIFICATION,
            message: cours ? `${cours.nom_cours} : ${session.titre}` : session.titre,
            type_notification: "info",
            lien: lienDe(session),
        });
        return { prevenus: retenus.length, non_prevenus: ids.length - retenus.length };
    } catch (erreur) {
        console.error(`Questionnaire ${session.id_session} : la classe n'a pas été prévenue (${erreur.message})`);
        return { prevenus: 0, non_prevenus: ids.length, echec: true };
    }
};
