// Rôle : routes des enseignants (/api/enseignants) : lire les profils, les charges, les classes, les compétences et gérer les enseignants.
import express from "express";
import { param } from "express-validator";
import {
    getAllEnseignants,
    getEnseignantById,
    createEnseignant,
    updateEnseignant,
    deleteEnseignant,
    importEnseignants,
    getChargesEnseignants,
    getChargeEnseignant,
    getCompetences,
    setCompetences,
    getDisponibiliteEnseignant,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateEnseignantCreation,
    validateEnseignantUpdate,
    validateCompetences,
    handleValidationErrors,
} from "../middleware/index.js";
import { exigerDroit, exigerDroitOuSoi } from "../middleware/habilitationMiddleware.js";
import { plafondImportPersonnes } from "../middleware/plafondImportPersonnes.js";
import { mesClasses } from "../services/planning/mesClasses.js";

/**
 * Fiches des enseignants (ADM-01, annexe R106 à R117) : un droit nommé par route, jamais un rôle
 * écrit en dur. La fiche se lit avec `enseignants.fiche`, s'écrit avec `enseignants.ecrire`
 * (responsable pédagogique à portée école) ; chacun garde l'accès à la sienne. Le compte et ses
 * rôles restent à l'administrateur système (/api/users).
 */
const router = express.Router();
// Le garde « soi » et la recherche lisent le même identifiant entier.
const validerId = [param("id").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(), handleValidationErrors];

// 🔍 Liste des enseignants (R106 : enseignant, intervenant, direction, scolarité, responsable, planification, salles)
router.get("/", authenticateToken, exigerDroit("enseignants.lire"), asyncHandler(getAllEnseignants));

// 📊 Charges de tous les enseignants (R107 : direction et responsable, filtrées à sa portée)
router.get("/charges", authenticateToken, exigerDroit("enseignants.charges"), asyncHandler(getChargesEnseignants));

// 🎓 Mes classes (R108) : modules × groupes de ses services et de son emploi du temps, séance en
// cours ou prochaine séance d'abord (choix de la classe d'un devoir, d'un quiz). Le droit retenu
// est celui des séances de l'enseignant et de l'intervenant ; la liste ne contient que ses classes.
router.get("/mes-classes", authenticateToken, exigerDroit("presences.saisir"), asyncHandler(async (req, res) => res.json(await mesClasses(req.user))));

// 🔍 Une fiche (R109) : soi, ou un rôle qui lit les fiches
router.get("/:id", authenticateToken, validerId, exigerDroitOuSoi("enseignants.fiche"), asyncHandler(getEnseignantById));

// 📊 Charge d'un enseignant (R110) : lui-même, ou un rôle qui la lit
router.get("/:id/charge", authenticateToken, validerId, exigerDroitOuSoi("enseignants.fiche"), asyncHandler(getChargeEnseignant));

// 🎓 Compétences (R111, R112) : lecture par l'enseignant, la direction et le responsable pédagogique, écriture par le
// responsable pédagogique à portée école
router.get("/:id/competences", authenticateToken, exigerDroit("enseignants.competences.lire"), asyncHandler(getCompetences));
router.put("/:id/competences", authenticateToken, exigerDroit("enseignants.ecrire"), validateCompetences, asyncHandler(setCompetences));

// 🕐 Disponibilité sur un créneau (R113) : lecture de planification (règle permanent / vacataire)
router.get("/:id/disponibilite", authenticateToken, exigerDroit("enseignants.disponibilite"), asyncHandler(getDisponibiliteEnseignant));

// ➕ Créer une fiche enseignant (R114) : responsable pédagogique à portée école
router.post(
    "/",
    authenticateToken,
    exigerDroit("enseignants.ecrire"),
    validateEnseignantCreation,
    handleValidationErrors,
    asyncHandler(createEnseignant)
);

// ✏️ Mettre à jour une fiche (R115) — le profil personnel passe par /api/users
router.put(
    "/:id",
    authenticateToken,
    exigerDroit("enseignants.ecrire"),
    validateEnseignantUpdate,
    asyncHandler(updateEnseignant)
);

// 🗑️ Supprimer une fiche (R116)
router.delete(
    "/:id",
    authenticateToken,
    exigerDroit("enseignants.ecrire"),
    asyncHandler(deleteEnseignant)
);

// 📥 Importer des fiches enseignants en masse (R117)
router.post(
    "/import",
    authenticateToken,
    exigerDroit("enseignants.ecrire"),
    plafondImportPersonnes("enseignants"),
    asyncHandler(importEnseignants)
);

export default router;
