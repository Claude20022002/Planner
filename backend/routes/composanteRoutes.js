// Rôle : routes des composantes (/api/composantes) : modifier ou supprimer une composante selon les droits sur sa filière.
import express from "express";
import { updateComposante, deleteComposante } from "../controllers/index.js";
import { authenticateToken, asyncHandler, validateComposante } from "../middleware/index.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { couplesDeLaComposante } from "../middleware/porteeReferentiel.js";

const router = express.Router();

// Composantes d'un module (création et liste : /api/cours/:idCours/composantes) : référentiel écrit
// par le responsable pédagogique dans sa portée et par la scolarité (ADM-01, R50 et R51) ; hors
// portée, la composante répond 404 comme si elle n'existait pas.
router.use(authenticateToken, exigerDroit("referentiel.ecrire"));

const portee = exigerPortee("referentiel.ecrire", couplesDeLaComposante);

router.put("/:id", validateComposante(false), portee, asyncHandler(updateComposante));
router.delete("/:id", portee, asyncHandler(deleteComposante));

export default router;
