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

// Pour le studio, seuls les autres rôles du compte peuvent ouvrir la lecture et définir sa portée.
const exigerLectureStudio = (req, res, next) => {
    const { rolesComptes, porteesRoles } = req.user;
    req.lecteurStudio = {
        rolesComptes: rolesComptes.filter(({ role }) => role !== "intervenant" && role !== "vie_scolaire"),
        porteesRoles,
    };
    return exigerDroit(DROIT_LECTURE)({ user: req.lecteurStudio }, res, next);
};

/**
 * La vue d'une salle n'a pas de portée : une salle est une ressource de l'école (chef, 23 déc.). La vue de l'école
 * non plus : c'est une liste, que ses libellés limitent à la portée du lecteur (P1-0, chef, 25 déc.).
 */
const SANS_OBJET = ["salle", "ecole"];
const exigerPorteeDeLaVue = (req, res, next) =>
    SANS_OBJET.includes(req.vueStudio.type) ? next() : exigerPortee(DROIT_LECTURE, couplesDeLaVue)(
        { user: req.lecteurStudio, vueStudio: req.vueStudio }, res, next,
    );

router.get("/semaine", exigerLectureStudio, validerVueSemaine, exigerPorteeDeLaVue, asyncHandler(lireSemaine));
router.post("/lots", exigerDroit(DROIT_ECRITURE), asyncHandler(appliquerLotStudio));
router.get("/indicateurs", exigerLectureStudio, asyncHandler(lireIndicateurs));

export default router;
