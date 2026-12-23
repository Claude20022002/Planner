// Rôle : routes des valeurs du moteur (/api/moteur/valeurs) : lire les réglages et gérer les versions du moteur pour l'administration.
import express from "express";
import { abandonnerVersionMoteur, annulerVersionMoteur, appliquerVersionMoteur, getReglagesMoteur, getValeursMoteur, getVersionMoteur, getVersionsMoteur, postApercuVersionMoteur, postVersionMoteur } from "../controllers/index.js";
import { authenticateToken, asyncHandler } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

/**
 * Réglages du moteur de planification (ADM-01, annexe R226 à R234).
 * Lecture : direction et responsable de planification à portée école (`moteur.lire`).
 * Aperçu d'une version : même auditoire (`moteur.verifier`, vérification à blanc).
 * Créer, appliquer, abandonner ou annuler une version : direction seule (`moteur.appliquer`).
 */
const router = express.Router();
router.use(authenticateToken);

router.get("/valeurs", exigerDroit("moteur.lire"), asyncHandler(getValeursMoteur));
router.get("/reglages", exigerDroit("moteur.lire"), asyncHandler(getReglagesMoteur));
router.get("/versions", exigerDroit("moteur.lire"), asyncHandler(getVersionsMoteur));
router.get("/versions/:id", exigerDroit("moteur.lire"), asyncHandler(getVersionMoteur));
router.post("/versions", exigerDroit("moteur.appliquer"), asyncHandler(postVersionMoteur));
router.post("/versions/apercu", exigerDroit("moteur.verifier"), asyncHandler(postApercuVersionMoteur));
router.post("/versions/:id/appliquer", exigerDroit("moteur.appliquer"), asyncHandler(appliquerVersionMoteur));
router.post("/versions/:id/abandonner", exigerDroit("moteur.appliquer"), asyncHandler(abandonnerVersionMoteur));
router.post("/versions/:id/annuler", exigerDroit("moteur.appliquer"), asyncHandler(annulerVersionMoteur));

export default router;
