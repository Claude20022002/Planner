import { Campus, Salle } from "../models/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { TYPES_SALLE, RESERVABLE_PAR } from "../config/referentiel.js";
import { preparerCorpsSalle } from "../services/planning/controleChampsSalle.js";
import { capaciteExamenParDefaut, importerSalles, nomDejaPris } from "../services/planning/salles.js";

/**
 * Contrôleur pour les salles (rattachées à un campus : Gandhi, Stendhal…)
 */

const salleIntrouvable = (res, id) =>
    res.status(404).json({ message: "Salle non trouvée", error: `Aucune salle trouvée avec l'ID ${id}` });

const preparerSalle = (body, res) => {
    const pret = preparerCorpsSalle(body);
    if (pret.erreur) {
        res.status(400).json({ message: "Erreur de validation", error: pret.erreur });
        return null;
    }
    return pret.data;
};

// 🔍 Récupérer toutes les salles (avec pagination)
export const getAllSalles = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    const where = {};
    if (req.query.type_salle) where.type_salle = req.query.type_salle;
    if (req.query.id_campus) where.id_campus = req.query.id_campus;
    if (req.query.disponible !== undefined) where.disponible = req.query.disponible === "true";

    // Filtre par code campus (?campus=G) ou, pour compatibilité, par nom (?batiment=Gandhi)
    const campusFiltre = req.query.campus || req.query.batiment;
    if (campusFiltre) {
        const campus = await Campus.findOne({
            where: req.query.campus ? { code: String(campusFiltre).toUpperCase() } : { nom: campusFiltre },
        });
        if (!campus) return res.json(createPaginationResponse([], 0, page, limit));
        where.id_campus = campus.id_campus;
    }

    const { count, rows: salles } = await Salle.findAndCountAll({
        where,
        limit,
        offset,
        distinct: true,
        order: [["nom_salle", "ASC"]],
    });

    res.json(createPaginationResponse(salles, count, page, limit));
});

// 🔍 Listes fermées utiles aux formulaires (types de salle, droits de réservation)
export const getReferentielSalles = asyncHandler(async (req, res) => {
    res.json({ types_salle: TYPES_SALLE, reservable_par: RESERVABLE_PAR });
});

// 🔍 Récupérer une salle par ID
export const getSalleById = asyncHandler(async (req, res) => {
    const salle = await Salle.findByPk(req.params.id);
    if (!salle) return salleIntrouvable(res, req.params.id);
    res.json(salle);
});

// ➕ Créer une salle
export const createSalle = asyncHandler(async (req, res) => {
    const data = preparerSalle(req.body, res);
    if (!data) return;

    if (await nomDejaPris(data.nom_salle)) {
        return res.status(409).json({
            message: "Salle déjà existante",
            error: `Une salle avec le nom "${data.nom_salle}" existe déjà`,
        });
    }
    if (!(await Campus.findByPk(data.id_campus))) {
        return res.status(400).json({ message: "Erreur de validation", error: "Campus inconnu" });
    }
    data.capacite_examen ??= await capaciteExamenParDefaut(data.capacite);

    const { id_salle } = await Salle.create(data);
    const salle = await Salle.findByPk(id_salle);

    res.status(201).json({ message: "Salle créée avec succès", salle });
});

// ✏️ Mettre à jour une salle
export const updateSalle = asyncHandler(async (req, res) => {
    const salle = await Salle.findByPk(req.params.id);
    if (!salle) return salleIntrouvable(res, req.params.id);

    const data = preparerSalle(req.body, res);
    if (!data) return;

    if (data.nom_salle && data.nom_salle !== salle.nom_salle && (await nomDejaPris(data.nom_salle, salle.id_salle))) {
        return res.status(409).json({
            message: "Nom de salle déjà utilisé",
            error: `Une salle avec le nom "${data.nom_salle}" existe déjà`,
        });
    }
    if (data.id_campus !== undefined && !(await Campus.findByPk(data.id_campus))) {
        return res.status(400).json({ message: "Erreur de validation", error: "Campus inconnu" });
    }

    await salle.update(data);
    await salle.reload();

    res.json({ message: "Salle mise à jour avec succès", salle });
});

// 🗑️ Supprimer une salle
export const deleteSalle = asyncHandler(async (req, res) => {
    const salle = await Salle.findByPk(req.params.id);
    if (!salle) return salleIntrouvable(res, req.params.id);

    await salle.destroy();
    res.json({ message: "Salle supprimée avec succès" });
});

// 🔍 Récupérer les salles disponibles
export const getSallesDisponibles = asyncHandler(async (req, res) => {
    const { page, limit, offset } = getPaginationParams(req, 10);

    const { count, rows: salles } = await Salle.findAndCountAll({
        where: { disponible: true },
        limit,
        offset,
        distinct: true,
        order: [["nom_salle", "ASC"]],
    });

    res.json(createPaginationResponse(salles, count, page, limit));
});

/**
 * 📥 Import de l'inventaire des salles (lignes déjà lues du CSV par le frontend).
 * Les contrôles ligne à ligne et la transaction tout ou rien vivent dans
 * `services/planning/salles.js` (QUA-02) ; le contrôleur ne fait que répondre.
 */
export const importSalles = asyncHandler(async (req, res) => {
    const resultat = await importerSalles(req.body?.salles);
    if (resultat.refus) {
        return res.status(400).json({ message: "Erreur de validation", error: resultat.refus });
    }
    if (resultat.erreurs) {
        return res.status(400).json({ message: "Import refusé : corrigez les lignes signalées", erreurs: resultat.erreurs });
    }

    res.json({ message: "Import terminé", crees: resultat.crees, mises_a_jour: resultat.misesAJour });
});
