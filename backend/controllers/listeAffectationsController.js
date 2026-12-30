/** Liste les affectations de l'administration avec leurs filtres et leur pagination. */
import { Op } from "sequelize";
import { Affectation, Cours, Groupe, Salle, Creneau, Users } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { appliquerRamadan } from "../services/planning/ramadan.js";
import { COMPTE_AFFICHE } from "../utils/champsCompte.js";

// 🔍 Récupérer toutes les affectations (avec pagination)
export const getAllAffectations = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    // Filtres optionnels
    const where = {};
    if (req.query.statut) {
        where.statut = req.query.statut;
    }
    if (req.query.date_seance) {
        where.date_seance = req.query.date_seance;
    } else if (req.query.date_from && req.query.date_to) {
        where.date_seance = { [Op.between]: [req.query.date_from, req.query.date_to] };
    } else if (req.query.date_from) {
        where.date_seance = { [Op.gte]: req.query.date_from };
    }

    const campus = req.query.id_campus;
    if (campus !== undefined) {
        if (typeof campus !== "string" || !/^[1-9]\d{0,9}$/.test(campus) || Number(campus) > 2147483647) {
            return res.status(400).json({ message: "Identifiant de campus invalide" });
        }
        const salles = await Salle.unscoped().findAll({
            where: { id_campus: Number(campus) }, attributes: ["id_salle"], raw: true,
        });
        where.id_salle = { [Op.in]: salles.map((salle) => salle.id_salle) };
    }

    // En deux temps : total et identifiants de la page sans jointure (lus dans l'index de date),
    // puis ces seules séances avec leurs détails. Trier le résultat joint complet avant LIMIT
    // coûtait ~230 ms sur une année de séances.
    // Par défaut les plus récentes d'abord (listes de gestion). « ordre=asc » rend les plus proches
    // d'abord : une page est plafonnée à 100 séances, et un tableau des prochaines séances qui
    // demande trois jours de campus (plus de 200) perdait celles du jour, coupées en fin de tri.
    const sens = req.query.ordre === "asc" ? "ASC" : "DESC";
    const ordre = [["date_seance", sens], ["id_affectation", sens]];
    const [count, pageIds] = await Promise.all([
        Affectation.count({ where }),
        Affectation.findAll({ where, attributes: ["id_affectation"], order: ordre, limit, offset, raw: true }),
    ]);
    const affectations = !pageIds.length
        ? []
        : await Affectation.findAll({
            where: { id_affectation: pageIds.map((p) => p.id_affectation) },
            include: [
                { model: Cours, as: "cours" },
                { model: Groupe, as: "groupe" },
                {
                    model: Users,
                    as: "enseignant",
                    attributes: COMPTE_AFFICHE,
                },
                { model: Salle, as: "salle" },
                { model: Creneau, as: "creneau" },
                {
                    model: Users,
                    as: "admin_createur",
                    attributes: COMPTE_AFFICHE,
                },
            ],
            order: ordre,
        });
    await appliquerRamadan(affectations);

    res.json(createPaginationResponse(affectations, count, page, limit));
});
