// Rôle : routes des réservations (/api/reservations) : consulter, vérifier, créer, valider, refuser ou annuler les réservations pour l'administration.
import express from "express";
import {
    annulerReservationExistante,
    createReservation,
    getReservation,
    getReservations,
    refuserReservation,
    validerReservationDemandee,
    verifierReservation,
} from "../controllers/reservationController.js";
import { asyncHandler, authenticateToken, validateReservation } from "../middleware/index.js";
import { exigerDroit, exigerDroitParmi } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

// ADM-01, R295 à R301 : SAL et DIR consultent, SAL gère et force, PED-é gère les examens.
// Le type est vérifié dans le service, sur la réservation enregistrée quand elle existe.
router.use(authenticateToken);

const LIRE = exigerDroit("reservations.consulter");
const GERER = exigerDroitParmi("reservations.gerer", "reservations.examens");

// 🔍 Liste et détail
router.get("/", LIRE, asyncHandler(getReservations));
router.get("/:id", LIRE, asyncHandler(getReservation));

// 🧪 Vérifier et ➕ réserver
router.post("/verifier", GERER, validateReservation, asyncHandler(verifierReservation));
router.post("/", GERER, validateReservation, asyncHandler(createReservation));

// ✅ Valider, ❌ refuser (demandes anciennes encore en attente) ; 🚫 annuler
router.patch("/:id/valider", GERER, asyncHandler(validerReservationDemandee));
router.patch("/:id/refuser", GERER, asyncHandler(refuserReservation));
router.patch("/:id/annuler", GERER, asyncHandler(annulerReservationExistante));

export default router;
