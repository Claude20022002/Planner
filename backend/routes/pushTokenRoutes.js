// Rôle : routes des jetons push (/api/push-tokens) : enregistrer ou supprimer le jeton push du compte connecté.
import express from "express";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { enregistrer, supprimer } from "../controllers/pushTokenController.js";

/**
 * Jetons push de l'application mobile (phase D3) : chacun ne gère que les siens.
 * ADM-01 (annexe R272 et R273) : tout compte connecté, par `compte.soi` ; le contrôleur ne touche
 * que les jetons du compte de la session.
 */
const router = express.Router();

router.post("/", authenticateToken, exigerDroit("compte.soi"), enregistrer);
router.delete("/:token", authenticateToken, exigerDroit("compte.soi"), supprimer);

export default router;
