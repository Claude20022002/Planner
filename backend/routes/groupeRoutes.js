// Rôle : routes des groupes (/api/groupes) : lire les groupes et leur arbre, puis gérer les groupes selon les droits sur la filière.
import express from "express";
import {
    getAllGroupes,
    getGroupeById,
    createGroupe,
    updateGroupe,
    deleteGroupe,
    getArbreGroupes,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateGroupeCreation,
    validateGroupeUpdate,
} from "../middleware/index.js";
import { exigerDroit, exigerPortee } from "../middleware/habilitationMiddleware.js";
import { couplesApresModification, couplesDuCorps } from "../middleware/porteeReferentiel.js";
import { couplesDuGroupe } from "../services/habilitations/portee.js";

const router = express.Router();

// 🔍 Récupérer tous les groupes (Tous les utilisateurs authentifiés)
router.get("/", authenticateToken, asyncHandler(getAllGroupes));

// 🌳 Arbre promotions → TD → TP (Tous les utilisateurs authentifiés)
router.get("/arbre", authenticateToken, asyncHandler(getArbreGroupes));

// 🔍 Récupérer un groupe par ID (Tous les utilisateurs authentifiés)
router.get("/:id", authenticateToken, asyncHandler(getGroupeById));

// ✏️ Groupes : responsable pédagogique dans sa portée, et scolarité (ADM-01, R198 à R200) ; hors
// portée, le groupe répond 404 comme s'il n'existait pas.
const gestion = [authenticateToken, exigerDroit("referentiel.ecrire")];
const portee = (resoudre) => exigerPortee("referentiel.ecrire", resoudre);

router.post("/", ...gestion, validateGroupeCreation, portee(couplesDuCorps), asyncHandler(createGroupe));
router.put("/:id", ...gestion, validateGroupeUpdate, portee(couplesApresModification(couplesDuGroupe)), asyncHandler(updateGroupe));
router.delete("/:id", ...gestion, portee((req) => couplesDuGroupe(req.params.id)), asyncHandler(deleteGroupe));

export default router;
