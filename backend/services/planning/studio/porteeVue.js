/**
 * Portée d'une vue du studio (EDT-09 E2, décision du chef du 23 déc.), pour un compte limité à
 * une filière ou à un niveau : un groupe de sa portée ; un enseignant qui a au moins une séance de
 * la semaine (titulaire ou co-enseignant) dans un groupe de sa portée ; toute salle, ressource de
 * l'école. Hors portée : 404 (`exigerPortee`). Un compte à portée école voit tout.
 */
import { Op } from "sequelize";
import { Affectation, Enseignant, EnseignementEnseignant, Filiere, Groupe } from "../../../models/index.js";
import { STATUTS_ACTIFS } from "../../../../shared/planning/verdict/index.js";
import { couplesDuGroupe, objetDansPortee } from "../../habilitations/portee.js";
import { datesDeLaSemaine } from "./semaine.js";

export const DROIT_LECTURE = "planning.lire";

/**
 * Couples (filière, niveau, cycle) des groupes des séances de l'enseignant dans la semaine ;
 * null s'il n'existe pas, [] s'il n'a aucune séance cette semaine.
 */
export const couplesDeLEnseignant = async (idUser, semaine) => {
    if (!(await Enseignant.findByPk(idUser, { attributes: ["id_user"] }))) return null;
    const dates = datesDeLaSemaine(semaine);
    const services = await EnseignementEnseignant.findAll({
        where: { id_user: idUser, role: "co_enseignant", statut_service: { [Op.ne]: "refuse" } },
        attributes: ["id_enseignement"],
    });
    const siens = [{ id_user_enseignant: idUser }, ...(services.length ? [{ id_enseignement: services.map((s) => s.id_enseignement) }] : [])];
    const seances = await Affectation.findAll({
        where: { [Op.or]: siens, statut: STATUTS_ACTIFS, date_seance: { [Op.between]: [dates[0], dates[6]] } },
        attributes: ["id_affectation"],
        include: [{
            model: Groupe,
            as: "groupe",
            attributes: ["id_filiere", "niveau"],
            include: [{ model: Filiere, as: "filiere", attributes: ["cycle"], required: false }],
        }],
    });
    return seances.filter((s) => s.groupe).map(({ groupe }) => ({
        id_filiere: groupe.id_filiere, niveau: groupe.niveau, cycle: groupe.filiere?.cycle ?? null,
    }));
};

/**
 * Résolveur de `exigerPortee` pour les vues groupe et enseignant (la vue salle n'en a pas). Pour
 * un enseignant, une seule séance dans la portée suffit : on rend ses couples dans la portée, ou
 * tous s'il n'y en a aucun (refus).
 * @param {object} req `req.vueStudio` ({ type, id, semaine }) posé par la validation, `req.user`
 */
export const couplesDeLaVue = async (req) => {
    const { type, id, semaine } = req.vueStudio;
    if (type === "groupe") return couplesDuGroupe(id);
    const couples = await couplesDeLEnseignant(id, semaine);
    if (!couples) return null;
    const dansPortee = couples.filter((c) => objetDansPortee(req.user, [c], DROIT_LECTURE));
    return dansPortee.length ? dansPortee : couples;
};
