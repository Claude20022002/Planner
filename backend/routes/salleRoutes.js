// Rôle : routes des salles (/api/salles) : lire les salles et leur référentiel, puis créer, modifier, supprimer ou importer les salles.
import express from "express";
import {
    getAllSalles,
    getSalleById,
    createSalle,
    updateSalle,
    deleteSalle,
    getSallesDisponibles,
    getReferentielSalles,
    importSalles,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateSalleCreation,
    validateSalleUpdate,
} from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

// Inventaire des salles (ADM-01, annexe R302 à R309) : lecture ouverte à tout compte connecté,
// écriture au seul responsable des salles (`salles.ecrire`)
const ECRIRE = exigerDroit("salles.ecrire");

// 🔍 Récupérer toutes les salles (Tous les utilisateurs authentifiés)
router.get("/", authenticateToken, asyncHandler(getAllSalles));

// 🔍 Listes fermées des formulaires : types de salle, droits de réservation
router.get("/referentiel", authenticateToken, asyncHandler(getReferentielSalles));

// 🔍 Récupérer les salles disponibles (Tous les utilisateurs authentifiés)
router.get(
    "/disponibles/liste",
    authenticateToken,
    asyncHandler(getSallesDisponibles)
);

// 📥 Importer l'inventaire des salles (tout ou rien)
router.post("/import", authenticateToken, ECRIRE, asyncHandler(importSalles));

// 🔍 Récupérer une salle par ID (Tous les utilisateurs authentifiés)
router.get("/:id", authenticateToken, asyncHandler(getSalleById));

// ➕ Créer une salle
router.post(
    "/",
    authenticateToken,
    ECRIRE,
    validateSalleCreation,
    asyncHandler(createSalle)
);

// ✏️ Mettre à jour une salle
router.put(
    "/:id",
    authenticateToken,
    ECRIRE,
    validateSalleUpdate,
    asyncHandler(updateSalle)
);

// 🗑️ Supprimer une salle
router.delete(
    "/:id",
    authenticateToken,
    ECRIRE,
    asyncHandler(deleteSalle)
);

export default router;
