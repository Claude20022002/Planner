// Rôle : routes des comptes (/api/users) : lire, créer, modifier, supprimer, importer, réinitialiser, désactiver, réactiver et anonymiser les comptes.
import express from "express";
import { reinitialiser as reinitialiserMfa } from "../services/mfa.js";
import { contexteDe } from "../services/journalSecurite.js";
import { planification } from "../utils/erreursPlanning.js";
import { apercuDesactivation } from "../services/desactivation/apercu.js";
import { annulerProgrammation, desactiver, reactiver } from "../services/desactivation/desactivation.js";
import { apercuLot, desactiverEnLot, retablirEnLot } from "../services/desactivation/lot.js";
import { anonymiser } from "../services/desactivation/anonymisation.js";
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    importUsers,
    getRolesCompte,
    putRolesCompte,
} from "../controllers/index.js";
import {
    authenticateToken,
    asyncHandler,
    validateUserCreation,
    validateUserUpdate,
    handleValidationErrors,
} from "../middleware/index.js";
import { exigerDroit, exigerDroitOuSoi } from "../middleware/habilitationMiddleware.js";
import { plafondImportPersonnes } from "../middleware/plafondImportPersonnes.js";

const router = express.Router();

// ADM-01 (annexe, R385 à R399) : comptes et rôles sous droit nommé. `comptes.lire` et
// `comptes.ecrire` n'ont que l'administrateur système ; chacun lit et modifie son propre profil
// par `compte.soi` (champs limités, contrôleur).

// 🔍 Récupérer tous les utilisateurs (administrateur système)
router.get("/", authenticateToken, exigerDroit("comptes.lire"), asyncHandler(getAllUsers));

// 🔍 Récupérer un utilisateur par ID (soi-même, ou administrateur système)
router.get(
    "/:id",
    authenticateToken,
    exigerDroit("compte.soi"),
    exigerDroitOuSoi("comptes.lire", "id"),
    asyncHandler(getUserById)
);

// 🧩 Rôles et portées d'un compte (ADM-01, § 4.6) : lecture et remplacement d'un bloc, réservés à
// l'administrateur système ; un compte ne change jamais ses propres rôles (attribution.js)
router.get("/:id/roles", authenticateToken, exigerDroit("comptes.lire"), planification(getRolesCompte));
router.put("/:id/roles", authenticateToken, exigerDroit("comptes.roles"), planification(putRolesCompte));

// ➕ Créer un utilisateur (administrateur système)
router.post(
    "/",
    authenticateToken,
    exigerDroit("comptes.ecrire"),
    validateUserCreation,
    handleValidationErrors,
    asyncHandler(createUser)
);

// ✏️ Mettre à jour un utilisateur (soi-même, ou administrateur système)
router.put(
    "/:id",
    authenticateToken,
    exigerDroit("compte.soi"),
    exigerDroitOuSoi("comptes.ecrire", "id"),
    validateUserUpdate,
    handleValidationErrors,
    asyncHandler(updateUser)
);

// Réinitialiser la double authentification d'un compte (téléphone perdu) : sessions fermées
// (administrateur système)
router.delete(
    "/:id/mfa",
    authenticateToken,
    exigerDroit("comptes.ecrire"),
    planification(async (req, res) => res.json(await reinitialiserMfa(req.user, req.params.id, contexteDe(req))))
);

// Désactivation des comptes (lot ME-17, administrateur système) : aperçu de ce qu'elle touche,
// désactivation immédiate ou programmée, annulation d'une programmation, réactivation,
// anonymisation ; en lot : aperçu (?ids=1,2 ou ?id_groupe=, &date=), désactivation, rétablissement
// d'un lot fait par erreur
const sysLecture = [authenticateToken, exigerDroit("comptes.lire")];
const sysEcriture = [authenticateToken, exigerDroit("comptes.ecrire")];
router.get("/desactivations/apercu", ...sysLecture, planification(async (req, res) => res.json(await apercuLot(req.user, req.query))));
router.post("/reactivations", ...sysEcriture, planification(async (req, res) => res.json(await retablirEnLot(req.user, req.body ?? {}, contexteDe(req)))));
router.get("/:id/desactivation", ...sysLecture, planification(async (req, res) => res.json(await apercuDesactivation(req.params.id, { date: req.query.date }))));
router.post("/:id/desactivation", ...sysEcriture, planification(async (req, res) => res.json(await desactiver(req.user, req.params.id, req.body ?? {}, contexteDe(req)))));
router.delete("/:id/desactivation", ...sysEcriture, planification(async (req, res) => res.json(await annulerProgrammation(req.user, req.params.id, contexteDe(req)))));
router.post("/:id/reactivation", ...sysEcriture, planification(async (req, res) => res.json(await reactiver(req.user, req.params.id, contexteDe(req)))));
router.post("/:id/anonymisation", ...sysEcriture, planification(async (req, res) => res.json(await anonymiser(req.user, req.params.id, contexteDe(req)))));
router.post("/desactivations", ...sysEcriture, planification(async (req, res) => res.json(await desactiverEnLot(req.user, req.body ?? {}, contexteDe(req)))));

// 🗑️ Supprimer un utilisateur (administrateur système) : seulement un compte sans historique
// (sinon le désactiver)
router.delete(
    "/:id",
    authenticateToken,
    exigerDroit("comptes.ecrire"),
    asyncHandler(deleteUser)
);

// 📥 Importer des utilisateurs en masse (administrateur système)
router.post(
    "/import",
    authenticateToken,
    exigerDroit("comptes.ecrire"),
    plafondImportPersonnes("users"),
    asyncHandler(importUsers)
);

export default router;
