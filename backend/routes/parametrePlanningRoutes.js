// Rôle : routes des paramètres de planning (/api/parametres-planning) : lire, modifier et réinitialiser les paramètres pour l'administration.
import express from "express";
import { getParametresPlanning, updateParametrePlanning, resetParametrePlanning } from "../controllers/index.js";
import { authenticateToken, asyncHandler } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

/**
 * Paramètres de planification (ADM-01, annexe R241 à R243) : anciennes routes de la configuration
 * du moteur. Lecture par la direction et par le responsable de planification à portée école
 * (`parametres.lire`) ; écriture par la direction seule (`parametres.modifier`), le panneau de
 * configuration (ADM-02) restant le chemin normal.
 */
const router = express.Router();
router.use(authenticateToken);

router.get("/", exigerDroit("parametres.lire"), asyncHandler(getParametresPlanning));
router.put("/:cle", exigerDroit("parametres.modifier"), asyncHandler(updateParametrePlanning));
router.delete("/:cle", exigerDroit("parametres.modifier"), asyncHandler(resetParametrePlanning));

export default router;
