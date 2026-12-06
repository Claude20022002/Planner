/** Couples réellement enseignés dans le référentiel et l'emploi du temps de l'année. */
import { Op } from "sequelize";
import { Affectation, CoursComposante, Enseignement, EnseignementEnseignant, Groupe, Periode } from "../../../models/index.js";
import { STATUTS_ACTIFS } from "../../planning/affectationRules.js";

export const couplesEnseignes = async (groupes, annee, { idCours, idEnseignant, transaction } = {}) => {
    if (!groupes.length) return [];
    const services = idEnseignant === undefined ? null : await EnseignementEnseignant.findAll({
        where: { id_user: idEnseignant, statut_service: { [Op.ne]: "refuse" } },
        attributes: ["id_enseignement"], raw: true, transaction, lock: transaction?.LOCK.SHARE,
    });
    const periodes = await Periode.findAll({ where: { id_annee: annee.id_annee }, attributes: ["id_periode"], raw: true, transaction, lock: transaction?.LOCK.SHARE });
    const enseignements = await Enseignement.findAll({
        where: {
            id_periode: { [Op.or]: [null, { [Op.in]: periodes.map((p) => p.id_periode) }] },
            ...(services && { id_enseignement: services.map((s) => s.id_enseignement) }),
        },
        attributes: ["id_enseignement", "id_composante"],
        include: [{ model: Groupe, as: "groupes", where: { id_groupe: groupes }, attributes: ["id_groupe"], through: { attributes: ["id_composante_origine"] } }],
        transaction, lock: transaction?.LOCK.SHARE,
    });
    // Le module suivi par un groupe mutualisé peut différer du module porteur de l'enseignement.
    const liens = enseignements.flatMap((e) => e.groupes.map((g) => ({
        id_groupe: g.id_groupe, id_composante: g.EnseignementGroupe?.id_composante_origine ?? e.id_composante,
    })));
    const composantes = await CoursComposante.findAll({
        where: { id_composante: [...new Set(liens.map((l) => l.id_composante))], ...(idCours && { id_cours: idCours }) },
        attributes: ["id_composante", "id_cours"], raw: true, transaction, lock: transaction?.LOCK.SHARE,
    });
    const coursParComposante = new Map(composantes.map((c) => [c.id_composante, c.id_cours]));
    const seances = await Affectation.findAll({
        where: {
            id_groupe: groupes, statut: STATUTS_ACTIFS, date_seance: { [Op.between]: [annee.date_debut, annee.date_fin] },
            ...(idCours && { id_cours: idCours }),
            ...(idEnseignant !== undefined && { id_user_enseignant: idEnseignant }),
        },
        attributes: ["id_groupe", "id_cours"], raw: true, transaction, lock: transaction?.LOCK.SHARE,
    });
    return [...liens.map((l) => ({ id_groupe: l.id_groupe, id_cours: coursParComposante.get(l.id_composante) })).filter((l) => l.id_cours), ...seances];
};
