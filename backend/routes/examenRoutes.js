import express from "express";
import {
    autoSurveillants,
    createExamen,
    deleteExamen,
    getChargeSurveillances,
    getExamen,
    getExamens,
    getMesExamens,
    getMesSurveillances,
    publier,
    setSurveillants,
    updateExamen,
    verifierExamen,
} from "../controllers/examenController.js";
import { asyncHandler, authenticateToken, requireRole, validateExamen } from "../middleware/index.js";
import { exigerDroit, exigerPersonnel } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

// Épreuves (ADM-01, annexe R167 à R178) : la lecture revient à `examens.lire`, la conduite de
// l'épreuve (création, surveillants, publication) à `examens.gerer`, soit le responsable de
// planification à portée école. « Mes surveillances » ne dépend pas d'un droit mais d'une
// désignation : la route est réservée au personnel (R167) et le service ne rend que les siennes.
const LIRE = exigerDroit("examens.lire");
const GERER = exigerDroit("examens.gerer");
const PERSONNEL = exigerPersonnel();

// Vues personnelles (avant /:id)
router.get("/mes-surveillances", PERSONNEL, asyncHandler(getMesSurveillances));
router.get("/mes-examens", requireRole("etudiant"), asyncHandler(getMesExamens));
router.get("/surveillances/charge", LIRE, asyncHandler(getChargeSurveillances));

// Épreuves, salles, surveillants, publication
router.get("/", LIRE, asyncHandler(getExamens));
router.post("/verifier", GERER, validateExamen(true), asyncHandler(verifierExamen));
router.post("/", GERER, validateExamen(true), asyncHandler(createExamen));
router.get("/:id", LIRE, asyncHandler(getExamen));
router.put("/:id", GERER, validateExamen(false), asyncHandler(updateExamen));
router.delete("/:id", GERER, asyncHandler(deleteExamen));
router.post("/:id/surveillants/auto", GERER, asyncHandler(autoSurveillants));
router.put("/:id/surveillants", GERER, asyncHandler(setSurveillants));
router.patch("/:id/publier", GERER, asyncHandler(publier));

export default router;
