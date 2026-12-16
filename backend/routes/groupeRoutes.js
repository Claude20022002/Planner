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
import { couplesDeLaFiliereDe, couplesDuCorps } from "../middleware/porteeReferentiel.js";
import { filiereDuGroupe } from "../services/planning/resolveursFiliere.js";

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
router.put("/:id", ...gestion, validateGroupeUpdate, portee(couplesDeLaFiliereDe(filiereDuGroupe)), asyncHandler(updateGroupe));
router.delete("/:id", ...gestion, portee(couplesDeLaFiliereDe(filiereDuGroupe)), asyncHandler(deleteGroupe));

export default router;
