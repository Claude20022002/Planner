// Rôle : routes des créneaux (/api/creneaux) : lire les créneaux et permettre à l'administration de les créer, modifier ou supprimer.
import express from "express";
import {
    getAllCreneaux,
    getCreneauById,
    createCreneau,
    updateCreneau,
    deleteCreneau,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateCreneauCreation,
    validateCreneauUpdate,
    handleValidationErrors,
} from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

// 🔍 Récupérer tous les créneaux (Tous les utilisateurs authentifiés)
router.get("/", authenticateToken, asyncHandler(getAllCreneaux));

// 🔍 Récupérer un créneau par ID (Tous les utilisateurs authentifiés)
router.get("/:id", authenticateToken, asyncHandler(getCreneauById));

// ⏕ Écriture : responsable de planification à portée école (ADM-01, R69 à R71 ; les enseignants
// choisissent parmi les créneaux existants). Une portée plus étroite reçoit 403, sans portée sur
// un créneau : le droit de calendrier s'entend à l'échelle de l'école.
const ecriture = exigerDroit("calendrier.ecrire");
router.post(
    "/",
    authenticateToken,
    ecriture,
    validateCreneauCreation,
    handleValidationErrors,
    asyncHandler(createCreneau)
);

// ✏️ Mettre à jour un créneau (responsable de planification à portée école)
router.put(
    "/:id",
    authenticateToken,
    ecriture,
    validateCreneauUpdate,
    asyncHandler(updateCreneau)
);

// 🗑️ Supprimer un créneau (responsable de planification à portée école)
router.delete(
    "/:id",
    authenticateToken,
    ecriture,
    asyncHandler(deleteCreneau)
);

export default router;
