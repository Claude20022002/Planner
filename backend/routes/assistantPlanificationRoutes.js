// Rôle : routes de l'assistant de planification (/api/assistant-planification, IAG-02 étape 2).
import express from "express";
import { authenticateToken } from "../middleware/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { apercuAssistant, exigerAssistantActif, messageAssistant } from "../controllers/assistantPlanificationController.js";
import { DROIT_ECRITURE } from "../services/planning/studio/lots.js";

const router = express.Router();

// Demander à l'assistant exige d'écrire le planning (plan d'IAG-02, § 1) ; la portée se vérifie par séance.
// Droit nommé, jamais requireAdmin ; le limiteur de débit de l'API s'applique (app.js).
router.use(authenticateToken, exigerDroit(DROIT_ECRITURE), exigerAssistantActif);

router.post("/apercu", asyncHandler(apercuAssistant));
router.post("/message", asyncHandler(messageAssistant));

export default router;
