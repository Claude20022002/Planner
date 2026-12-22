// Rôle : routes des cours (/api/cours) : lire les cours et leurs composantes, puis gérer les cours et la maquette selon les droits.
import express from "express";
import {
    getAllCours,
    getCoursById,
    createCours,
    updateCours,
    deleteCours,
    getComposantesDuCours,
    createComposante,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateCoursCreation,
    validateCoursUpdate,
    validateComposante,
} from "../middleware/index.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { couplesApresModification, couplesDuCorps } from "../middleware/porteeReferentiel.js";
import { couplesDuCours } from "../services/habilitations/portee.js";

const router = express.Router();

// 🔍 Récupérer tous les cours (Tous les utilisateurs authentifiés)
router.get("/", authenticateToken, asyncHandler(getAllCours));

// 🔍 Récupérer un cours par ID (Tous les utilisateurs authentifiés)
router.get("/:id", authenticateToken, asyncHandler(getCoursById));

// ✏️ Maquette : responsable pédagogique dans sa portée, et scolarité (ADM-01, R62 à R64 et R66) ;
// hors portée, l'objet répond 404 comme s'il n'existait pas.
const gestion = [authenticateToken, exigerDroit("referentiel.ecrire")];
const portee = (resoudre) => exigerPortee("referentiel.ecrire", resoudre);

router.post("/", ...gestion, validateCoursCreation, portee(couplesDuCorps), asyncHandler(createCours));
router.put("/:id", ...gestion, validateCoursUpdate, portee(couplesApresModification(couplesDuCours)), asyncHandler(updateCours));
router.delete("/:id", ...gestion, portee((req) => couplesDuCours(req.params.id)), asyncHandler(deleteCours));

// 🧩 Composantes d'un module (CM, TD, TP, Projet)
router.get("/:idCours/composantes", authenticateToken, asyncHandler(getComposantesDuCours));
router.post("/:idCours/composantes", ...gestion, validateComposante(true), portee((req) => couplesDuCours(req.params.idCours)), asyncHandler(createComposante));

export default router;
