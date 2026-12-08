import express from "express";
import {
    getEvenements,
    getEvenementById,
    createEvenement,
    updateEvenement,
    confirmerEvenement,
    deleteEvenement,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateEvenement,
    validateConfirmationEvenement,
} from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

// Calendrier des événements (ADM-01, annexe R161 à R166) : lecture par tout compte connecté,
// écriture par le responsable de planification à portée école (`calendrier.ecrire`)
const ECRIRE = exigerDroit("calendrier.ecrire");

// 🔍 Calendrier : vacances, fériés, examens, Ramadan… (tous les utilisateurs authentifiés)
router.get("/", asyncHandler(getEvenements));
router.get("/:id", asyncHandler(getEvenementById));

// ✏️ Écriture
router.post("/", ECRIRE, validateEvenement(true), asyncHandler(createEvenement));
router.put("/:id", ECRIRE, validateEvenement(false), asyncHandler(updateEvenement));
router.patch("/:id/confirmer", ECRIRE, validateConfirmationEvenement, asyncHandler(confirmerEvenement));
router.delete("/:id", ECRIRE, asyncHandler(deleteEvenement));

export default router;
