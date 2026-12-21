// Rôle : routes de la génération automatique (/api/generation-automatique) : lancer le calcul, suivre les sessions et gérer les snapshots.
import express from "express";
import {
    activerSnapshot,
    arreterSession,
    genererAffectations,
    getExplications,
    getSession,
    listerSessions,
    getSnapshot,
    listerSnapshots,
    rollbackSnapshot,
} from "../controllers/generationAutomatiqueController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);
const lire = exigerDroit("planning.generation_lire");
router.get("/sessions", lire, listerSessions);
router.get("/sessions/:id", lire, getSession);
router.get("/sessions/:id/explications", lire, getExplications);

router.use(requireRole("admin"));

/**
 * POST /api/generation-automatique/generer
 * Lance la génération Timefold d'une période : { id_periode, id_filieres?, duree_secondes? }
 */
router.post("/generer", genererAffectations);

// Suivi d'une génération (avancement, rapport) et arrêt anticipé
router.post("/sessions/:id/arreter", arreterSession);

router.get("/snapshots", listerSnapshots);
router.get("/snapshots/:id", getSnapshot);
router.post("/snapshots/:id/activate", activerSnapshot);
router.post("/snapshots/:id/rollback", rollbackSnapshot);

export default router;
