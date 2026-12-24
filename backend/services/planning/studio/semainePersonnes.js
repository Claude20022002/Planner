/**
 * Lectures des enseignants pour le jeu complet de la semaine (EDT-09 E2, avenant du 23 déc.) :
 * statut (permanent ou vacataire) et plafond hebdomadaire de chaque enseignant, déclarations de
 * disponibilité et vœux qui chevauchent la semaine. Jamais de nom ni de raison d'indisponibilité
 * (texte libre, parfois un motif personnel) : le verdict n'en a pas besoin.
 */
import { Op } from "sequelize";
import { Disponibilite, Enseignant } from "../../../models/index.js";

/**
 * @param {string[]} dates les sept dates de la semaine, du lundi au dimanche
 * @returns {Promise<{ enseignants: object[], declarations: object[] }>}
 */
export const lirePersonnesDeLaSemaine = async (dates, { transaction } = {}) => {
    const [enseignants, declarations] = await Promise.all([
        Enseignant.findAll({ attributes: ["id_user", "statut", "max_heures_semaine"], order: [["id_user", "ASC"]], transaction }),
        Disponibilite.findAll({
            where: { date_debut: { [Op.lte]: dates[6] }, date_fin: { [Op.gte]: dates[0] } },
            attributes: ["id_user_enseignant", "id_creneau", "date_debut", "date_fin", "disponible", "preference"],
            order: [["id_user_enseignant", "ASC"], ["id_creneau", "ASC"], ["date_debut", "ASC"]],
            transaction,
        }),
    ]);
    return {
        enseignants: enseignants.map((e) => ({ id_user: e.id_user, statut: e.statut, plafond: e.max_heures_semaine ?? null })),
        declarations: declarations.map((d) => ({
            id_user: d.id_user_enseignant,
            id_creneau: d.id_creneau,
            date_debut: d.date_debut,
            date_fin: d.date_fin,
            disponible: d.disponible,
            preference: d.preference,
        })),
    };
};
