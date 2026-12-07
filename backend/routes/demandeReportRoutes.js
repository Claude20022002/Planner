import express from "express";
import { authenticateToken } from "../middleware/index.js";
import {
    getAllDemandesReport,
    getDemandeReportById,
    createDemandeReport,
    updateDemandeReport,
    deleteDemandeReport,
    getDemandesReportByEnseignant,
    getDemandesReportByStatut,
    traiterDemandeReport,
    propositionsPourSeance,
    propositionsPourDemande,
} from "../controllers/demandeReportController.js";
import { confirmerReport } from "../controllers/reportConfirmationController.js";
import { accepterPlusTard, fixerDate } from "../controllers/reportPlusTardController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { exigerDroit, exigerDroitOuSoi, exigerDroitParmi } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

// Demandes de report (ADM-01, annexe R72 à R84) : l'enseignant et l'intervenant demandent pour
// leurs séances (`changements.demander`), le secrétariat et le responsable de planification à
// portée école traitent (`changements.traiter`). Les contrôles « auteur de la demande » et « sa
// séance » restent dans les contrôleurs : un droit ne dit jamais quel objet.
const TRAITER = exigerDroit("changements.traiter");
const DEMANDER = exigerDroitParmi("changements.demander", "changements.traiter");

// 🔍 Récupérer toutes les demandes de report
router.get("/", TRAITER, asyncHandler(getAllDemandesReport));

// 🔍 Récupérer les demandes de report par enseignant (l'enseignant concerné, ou traitement)
router.get(
    "/enseignant/:id_enseignant",
    exigerDroitOuSoi("changements.traiter", "id_enseignant"),
    asyncHandler(getDemandesReportByEnseignant)
);

// 🔍 Récupérer les demandes de report par statut
router.get("/statut/:statut", TRAITER, asyncHandler(getDemandesReportByStatut));

// 🔎 Créneaux et salles libres pour reporter une séance à une date (l'enseignant), ou pour une demande
router.post("/propositions", DEMANDER, asyncHandler(propositionsPourSeance));
router.get("/:id/propositions", TRAITER, asyncHandler(propositionsPourDemande));

// 🔍 Récupérer une demande de report par ID (auteur ou traitement, contrôlé dans le contrôleur :
// R77 ouvre la route à tout compte connecté et répond 404 pour qui n'y a pas droit)
router.get("/:id", asyncHandler(getDemandeReportById));

// ➕ Créer une demande de report (enseignant, pour ses propres séances)
router.post("/", DEMANDER, asyncHandler(createDemandeReport));

// ✏️ Mettre à jour / 🗑️ supprimer une demande en attente (auteur ou traitement)
router.put("/:id", DEMANDER, asyncHandler(updateDemandeReport));
router.delete("/:id", DEMANDER, asyncHandler(deleteDemandeReport));

// ✅ Traiter une demande de report (valider ou refuser) ; valider la met « à confirmer »
router.patch("/:id/traiter", TRAITER, asyncHandler(traiterDemandeReport));

// ✅ Confirmer un report validé, ou proposer un autre créneau (l'enseignant de la séance)
router.patch("/:id/confirmer", DEMANDER, asyncHandler(confirmerReport));

// 📅 Report à une date ultérieure (R-1) : accepter sans date, puis fixer la date
router.patch("/:id/plus-tard", TRAITER, asyncHandler(accepterPlusTard));
router.patch("/:id/reprogrammer", TRAITER, asyncHandler(fixerDate));

export default router;
