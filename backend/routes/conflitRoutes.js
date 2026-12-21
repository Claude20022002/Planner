// Rôle : routes des conflits (/api/conflits) : lire, créer, résoudre, supprimer et associer les conflits d'affectations.
import express from "express";
import { Conflit, ConflitAffectation, Affectation } from "../models/index.js";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { detailErreur } from "../middleware/errorHandler.js";
import { getPaginationParams, createPaginationResponse } from "../utils/paginationHelper.js";
import { pick } from "../utils/validationHelper.js";

const router = express.Router();

// Conflits de séances (ADM-01, annexe R52 à R59) : lecture par la direction et le responsable de
// planification à portée école (`conflits.consulter`), traitement par ce seul dernier (`conflits.gerer`).
// Un responsable de planification à portée filière reçoit 403 : le droit s'arrête à l'école.
router.use(authenticateToken);

const LIRE = exigerDroit("conflits.consulter");
const GERER = exigerDroit("conflits.gerer");

const CONFLIT_FIELDS = ["type_conflit", "description", "resolu", "date_resolution"];

// 🔍 Récupérer tous les conflits (paginé)
router.get("/", LIRE, async (req, res) => {
    try {
        const { page, limit, offset } = getPaginationParams(req, 10);

        const where = {};
        if (req.query.resolu !== undefined) {
            where.resolu = req.query.resolu === 'true';
        }

        const { count, rows: conflits } = await Conflit.findAndCountAll({
            where,
            include: [
                {
                    model: Affectation,
                    as: "affectations",
                    through: { attributes: [] },
                },
            ],
            limit,
            offset,
            order: [["id_conflit", "DESC"]],
        });

        res.json(createPaginationResponse(conflits, count, page, limit));
    } catch (error) {
        res.status(500).json({ message: "Erreur de récupération des conflits", error: detailErreur(error) });
    }
});

// 🔍 Récupérer les conflits non résolus (paginé) — avant /:id pour éviter le shadowing
router.get("/non-resolus/liste", LIRE, async (req, res) => {
    try {
        const { page, limit, offset } = getPaginationParams(req, 10);

        const { count, rows: conflits } = await Conflit.findAndCountAll({
            where: { resolu: false },
            include: [
                {
                    model: Affectation,
                    as: "affectations",
                    through: { attributes: [] },
                },
            ],
            limit,
            offset,
            order: [["id_conflit", "DESC"]],
        });

        res.json(createPaginationResponse(conflits, count, page, limit));
    } catch (error) {
        res.status(500).json({ message: "Erreur de récupération des conflits non résolus", error: detailErreur(error) });
    }
});

// 🔍 Récupérer un conflit par ID
router.get("/:id", LIRE, async (req, res) => {
    try {
        const conflit = await Conflit.findByPk(req.params.id, {
            include: [
                {
                    model: Affectation,
                    as: "affectations",
                    through: { attributes: [] },
                },
            ],
        });
        if (!conflit) {
            return res.status(404).json({ message: "Conflit non trouvé" });
        }
        res.json(conflit);
    } catch (error) {
        res.status(500).json({ message: "Erreur de récupération du conflit", error: detailErreur(error) });
    }
});

// ➕ Créer un conflit
router.post("/", GERER, async (req, res) => {
    try {
        const conflit = await Conflit.create(pick(req.body, CONFLIT_FIELDS));
        const conflitComplete = await Conflit.findByPk(conflit.id_conflit, {
            include: [
                {
                    model: Affectation,
                    as: "affectations",
                    through: { attributes: [] },
                },
            ],
        });
        res.status(201).json(conflitComplete);
    } catch (error) {
        res.status(400).json({ message: "Erreur lors de la création du conflit", error: detailErreur(error) });
    }
});

// ✏️ Mettre à jour un conflit (résolution)
router.put("/:id", GERER, async (req, res) => {
    try {
        const conflit = await Conflit.findByPk(req.params.id);
        if (!conflit) {
            return res.status(404).json({ message: "Conflit non trouvé" });
        }
        await conflit.update(pick(req.body, CONFLIT_FIELDS));
        const conflitComplete = await Conflit.findByPk(conflit.id_conflit, {
            include: [
                {
                    model: Affectation,
                    as: "affectations",
                    through: { attributes: [] },
                },
            ],
        });
        res.json(conflitComplete);
    } catch (error) {
        res.status(400).json({ message: "Erreur lors de la mise à jour du conflit", error: detailErreur(error) });
    }
});

// 🗑️ Supprimer un conflit
router.delete("/:id", GERER, async (req, res) => {
    try {
        const conflit = await Conflit.findByPk(req.params.id);
        if (!conflit) {
            return res.status(404).json({ message: "Conflit non trouvé" });
        }
        await conflit.destroy();
        res.json({ message: "Conflit supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la suppression du conflit", error: detailErreur(error) });
    }
});

// ➕ Associer une affectation à un conflit
router.post("/:id_conflit/affectation/:id_affectation", GERER, async (req, res) => {
    try {
        const conflitAffectation = await ConflitAffectation.create({
            id_conflit: req.params.id_conflit,
            id_affectation: req.params.id_affectation,
        });
        res.status(201).json(conflitAffectation);
    } catch (error) {
        res.status(400).json({ message: "Erreur lors de l'association du conflit à l'affectation", error: detailErreur(error) });
    }
});

// 🗑️ Dissocier une affectation d'un conflit
router.delete("/:id_conflit/affectation/:id_affectation", GERER, async (req, res) => {
    try {
        const conflitAffectation = await ConflitAffectation.findOne({
            where: {
                id_conflit: req.params.id_conflit,
                id_affectation: req.params.id_affectation,
            },
        });
        if (!conflitAffectation) {
            return res.status(404).json({ message: "Association non trouvée" });
        }
        await conflitAffectation.destroy();
        res.json({ message: "Association supprimée avec succès" });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la dissociation", error: detailErreur(error) });
    }
});

export default router;
