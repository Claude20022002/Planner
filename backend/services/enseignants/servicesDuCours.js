// Rôle : retrouver les enseignants affectés aux cours et groupes de l'année scolaire.
import { Op } from "sequelize";
import { CoursComposante, Enseignement, EnseignementEnseignant, Groupe, Periode } from "../../models/index.js";

export const servicesDesCours = async (idsCours, groupes, annee) => {
    if (!idsCours.length || !groupes.length || !annee) return [];
    const periodes = await Periode.findAll({ where: { id_annee: annee.id_annee }, attributes: ["id_periode"], raw: true });
    const enseignements = await Enseignement.findAll({
        where: { id_periode: { [Op.or]: [null, { [Op.in]: periodes.map((p) => p.id_periode) }] } },
        attributes: ["id_enseignement", "id_composante"],
        include: [
            { model: Groupe, as: "groupes", where: { id_groupe: groupes }, attributes: ["id_groupe"], through: { attributes: ["id_composante_origine"] } },
            { model: EnseignementEnseignant, as: "services", where: { statut_service: { [Op.ne]: "refuse" } }, attributes: ["id_user"] },
        ],
    });
    const composantes = await CoursComposante.findAll({ where: { id_cours: idsCours }, attributes: ["id_composante", "id_cours"], raw: true });
    const cours = new Map(composantes.map((c) => [c.id_composante, c.id_cours]));
    return enseignements.flatMap((e) => e.groupes.flatMap((g) => {
        // Un enseignement mutualisé peut correspondre à des modules différents selon le groupe.
        const id_cours = cours.get(g.EnseignementGroupe?.id_composante_origine ?? e.id_composante);
        return id_cours ? e.services.map((s) => ({ id_cours, id_groupe: g.id_groupe, id_user: s.id_user })) : [];
    }));
};
