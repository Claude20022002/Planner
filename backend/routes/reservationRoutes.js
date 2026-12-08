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
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

// La réservation de salles reste propre au responsable des salles (décision du 15 octobre 2026, après
// celle du 10 octobre qui retirait déjà la création aux enseignants) ; ADM-01 (annexe R295 à R301)
// ouvre la lecture à la direction et au responsable de planification, l'écriture restant à
// `reservations.gerer`. Les participants (jury, réunion) sont toujours prévenus par notification.
router.use(authenticateToken);

const LIRE = exigerDroit("reservations.lire");
const GERER = exigerDroit("reservations.gerer");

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
