// Rôle : routes des filières (/api/filieres) : lire les filières et leurs responsables, puis permettre à l'administration de les gérer.
import express from "express";
import {
    getAllFilieres,
    getFiliereById,
    createFiliere,
    updateFiliere,
    deleteFiliere,
    getResponsables,
    ajouterResponsable,
    retirerResponsable,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateFiliereCreation,
    validateFiliereUpdate,
    handleValidationErrors,
} from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

// 👤 Responsables de filière : lecture pour tous, nomination par l'administrateur système. Les
// routes écrivent les rôles 4 et 9 à portée filière par le miroir de services/habilitations (§ 4.6).
router.get("/:id/responsables", authenticateToken, asyncHandler(getResponsables));
router.post("/:id/responsables", authenticateToken, exigerDroit("filieres.responsables"), asyncHandler(ajouterResponsable));
router.delete("/:id/responsables/:idUser", authenticateToken, exigerDroit("filieres.responsables"), asyncHandler(retirerResponsable));

// 🔍 Récupérer toutes les filières (Tous les utilisateurs authentifiés)
router.get("/", authenticateToken, asyncHandler(getAllFilieres));

// 🔍 Récupérer une filière par ID (Tous les utilisateurs authentifiés)
router.get("/:id", authenticateToken, asyncHandler(getFiliereById));

// ✏️ Référentiel des filières : responsable pédagogique à portée école (ADM-01, R184 à R186) ;
// une portée plus étroite reçoit 403, la filière étant elle-même l'objet de la portée.
const ecriture = exigerDroit("filieres.ecrire");

// ➕ Créer une filière
router.post(
    "/",
    authenticateToken,
    ecriture,
    validateFiliereCreation,
    validateFiliereUpdate,
    handleValidationErrors,
    asyncHandler(createFiliere)
);

// ✏️ Mettre à jour une filière
router.put(
    "/:id",
    authenticateToken,
    ecriture,
    validateFiliereUpdate,
    asyncHandler(updateFiliere)
);

// 🗑️ Supprimer une filière
router.delete(
    "/:id",
    authenticateToken,
    ecriture,
    asyncHandler(deleteFiliere)
);

export default router;
