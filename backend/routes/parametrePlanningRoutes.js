// Rôle : routes des paramètres de planning (/api/parametres-planning) : lire, modifier et réinitialiser les paramètres pour l'administration.
import express from "express";
import { getParametresPlanning, updateParametrePlanning, resetParametrePlanning } from "../controllers/index.js";
import { authenticateToken, requireAdmin, asyncHandler } from "../middleware/index.js";

const router = express.Router();

// Paramètres de planification : lecture par l'administration ; l'écriture est passée au panneau de configuration (ADM-02)
router.use(authenticateToken, requireAdmin);

router.get("/", asyncHandler(getParametresPlanning));
router.put("/:cle", asyncHandler(updateParametrePlanning));
router.delete("/:cle", asyncHandler(resetParametrePlanning));

export default router;
