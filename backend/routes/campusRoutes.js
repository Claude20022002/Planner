// Rôle : routes des campus (/api/campus) : lire les campus et leurs trajets, puis gérer ces données pour l'administration.
import express from "express";
import {
    getAllCampus,
    createCampus,
    updateCampus,
    deleteCampus,
    getTrajets,
    upsertTrajet,
} from "../controllers/index.js";
import { authenticateToken, asyncHandler, validateCampus, validateTrajet } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

// 🔍 Campus et temps de trajet (tous les utilisateurs authentifiés)
router.get("/", asyncHandler(getAllCampus));
router.get("/trajets", asyncHandler(getTrajets));

// ✏️ Écriture : responsable des salles (ADM-01, R46 à R49) ; la lecture reste ouverte à tout compte
const ecriture = exigerDroit("salles.ecrire");
router.put("/trajets", ecriture, validateTrajet, asyncHandler(upsertTrajet));
router.post("/", ecriture, validateCampus(true), asyncHandler(createCampus));
router.put("/:id", ecriture, validateCampus(false), asyncHandler(updateCampus));
router.delete("/:id", ecriture, asyncHandler(deleteCampus));

export default router;
