// Rôle : routes des imprévus (/api/imprevus) : proposer des créneaux, gérer les absences, remplacements, salles et journées pour l'administration.
import express from "express";
import {
    creneauxPourReservation,
    creneauxPourSeance,
    getJour,
    getRemplacants,
    postAbsence,
    postAnnulerJour,
    postReloger,
    postRemplacer,
} from "../controllers/imprevuController.js";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit, exigerDroitParmi } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

// Imprévus (ADM-01, annexe R201 à R208) : l'enseignant et l'intervenant déclarent pour eux-mêmes
// (`changements.demander`), le secrétariat et le responsable de planification à portée école
// traitent (`changements.traiter`) ; les plages de réservation restent aux rôles de `imprevus.salles`.
// Le contrôle « sa séance, soi » reste dans le contrôleur.
const DEMANDER = exigerDroitParmi("changements.demander", "changements.traiter");
const TRAITER = exigerDroit("changements.traiter");
const SALLES = exigerDroit("imprevus.salles");

// 🧭 Assistant de créneaux (I8) : séance (ses séances, ou traitement) ; réservation (rôles des salles)
router.post("/assistant/seances", DEMANDER, creneauxPourSeance);
router.post("/assistant/reservations", SALLES, creneauxPourReservation);

// 🤒 Absence : l'enseignant pour lui-même, le secrétariat et la planification pour tous
router.post("/absences", DEMANDER, postAbsence);

// Remplaçants, salle hors service, journée à annuler
router.get("/seances/:id/remplacants", TRAITER, getRemplacants);
router.post("/seances/:id/remplacer", TRAITER, postRemplacer);
router.post("/salles/:id/reloger", TRAITER, postReloger);
router.get("/jour/:date", TRAITER, getJour);
router.post("/jour/:date/annuler", TRAITER, postAnnulerJour);

export default router;
