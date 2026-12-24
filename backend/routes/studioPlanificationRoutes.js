// Rôle : routes du studio de planification (/api/studio-planification, EDT-09).
import express from "express";
import { authenticateToken } from "../middleware/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { appliquerLotStudio, lireIndicateurs, lireSemaine, validerVueSemaine } from "../controllers/studioPlanificationController.js";
import { DROIT_ECRITURE } from "../services/planning/studio/lots.js";
import { DROIT_LECTURE, couplesDeLaVue } from "../services/planning/studio/porteeVue.js";

const router = express.Router();

// Droit nommé et portée (ADM-01), jamais requireAdmin ; le limiteur de débit de l'API s'applique (app.js)
router.use(authenticateToken);

/** La vue d'une salle n'a pas de portée : une salle est une ressource de l'école (chef, 23 déc.). */
const exigerPorteeDeLaVue = (req, res, next) =>
    req.vueStudio.type === "salle" ? next() : exigerPortee(DROIT_LECTURE, couplesDeLaVue)(req, res, next);

router.get("/semaine", exigerDroit(DROIT_LECTURE), validerVueSemaine, exigerPorteeDeLaVue, asyncHandler(lireSemaine));
router.post("/lots", exigerDroit(DROIT_ECRITURE), asyncHandler(appliquerLotStudio));
router.get("/indicateurs", exigerDroit(DROIT_LECTURE), asyncHandler(lireIndicateurs));

export default router;
