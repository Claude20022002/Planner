// Rôle : routes des étudiants (/api/etudiants) : lire, créer, modifier, supprimer, importer et synchroniser les étudiants selon les droits.
import express from "express";
import { param } from "express-validator";
import {
    getAllEtudiants,
    getEtudiantById,
    createEtudiant,
    updateEtudiant,
    deleteEtudiant,
    importEtudiants,
    syncGroupesEtudiants,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateEtudiantCreation,
    validateEtudiantUpdate,
    handleValidationErrors,
} from "../middleware/index.js";
import { exigerDroit, exigerDroitOuSoi } from "../middleware/habilitationMiddleware.js";
import { plafondImportPersonnes } from "../middleware/plafondImportPersonnes.js";

/**
 * Fiches des étudiants (ADM-01, annexe R154 à R160) : la scolarité, la direction et la vie scolaire
 * lisent les fiches et la scolarité les écrit ; le responsable pédagogique lit dans
 * sa portée seulement, et un étudiant hors de sa portée lui répond 404, comme un compte inexistant.
 * L'étudiant garde l'accès à sa propre fiche.
 */
const router = express.Router();

// 🔍 Liste des étudiants (R154) : un enseignant voit ses classes par « mes-classes », pas toute
// l'école avec ses adresses et ses téléphones ; la liste est filtrée à la portée
router.get("/", authenticateToken, exigerDroit("etudiants.lire"), asyncHandler(getAllEtudiants));

// 🔍 Une fiche (R155) : soi, ou un rôle qui lit les fiches — 404 hors portée
router.get(
    "/:id",
    authenticateToken,
    param("id").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
    handleValidationErrors,
    exigerDroitOuSoi("etudiants.lire"),
    asyncHandler(getEtudiantById)
);

// ➕ Créer une fiche étudiant (R156) : scolarité
router.post(
    "/",
    authenticateToken,
    exigerDroit("etudiants.ecrire"),
    validateEtudiantCreation,
    handleValidationErrors,
    asyncHandler(createEtudiant)
);

// ✏️ Mettre à jour une fiche (R157) : numéro, niveau et groupe relèvent de la scolarité
router.put(
    "/:id",
    authenticateToken,
    exigerDroit("etudiants.ecrire"),
    param("id").isInt({ min: 1, max: 2147483647 }).toInt(),
    validateEtudiantUpdate,
    asyncHandler(updateEtudiant)
);

// 🗑️ Supprimer une fiche (R158)
router.delete(
    "/:id",
    authenticateToken,
    exigerDroit("etudiants.ecrire"),
    asyncHandler(deleteEtudiant)
);

// 📥 Importer des étudiants en masse (R159)
router.post(
    "/import",
    authenticateToken,
    exigerDroit("etudiants.ecrire"),
    plafondImportPersonnes("etudiants"),
    asyncHandler(importEtudiants)
);

// 🔧 Réparer les liens groupe manquants (R160)
router.post(
    "/sync-groupes",
    authenticateToken,
    exigerDroit("etudiants.ecrire"),
    asyncHandler(syncGroupesEtudiants)
);

export default router;
