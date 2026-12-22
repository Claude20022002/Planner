// Rôle : routes des événements (/api/evenements) : lire le calendrier, gérer les événements, les périodes saisonnières et leurs fichiers.
import express from "express";
import evenementFichiersRoutes from "./evenementFichiersRoutes.js";
import {
    getEvenements,
    getEvenementById,
    createEvenement,
    updateEvenement,
    confirmerEvenement,
    deleteEvenement,
    apercuPeriode,
    propositionPeriode,
    aReprogrammerPeriode,
    garderPeriode,
    confirmerPeriode,
    supprimerPeriode,
    siPeriodeSaisonniere,
} from "../controllers/index.js";
import {
    authenticateToken,
    requireAdmin,
    asyncHandler,
    validateEvenement,
    validateConfirmationEvenement,
} from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

const router = express.Router();

router.use(authenticateToken);
router.use(evenementFichiersRoutes);

// Calendrier des événements (ADM-01, annexe R161 à R166) : lecture par tout compte connecté,
// écriture par le responsable de planification à portée école (`calendrier.ecrire`)
const ECRIRE = exigerDroit("calendrier.ecrire");

// 🔍 Calendrier : vacances, fériés, examens, Ramadan… (tous les utilisateurs authentifiés)
router.get("/", asyncHandler(getEvenements));
router.get("/:id", asyncHandler(getEvenementById));
// Aperçu d'une période saisonnière (EDT-02) : il nomme des personnes, réservé à l'administration
router.get("/:id/apercu-horaire", requireAdmin, asyncHandler(apercuPeriode));
router.get("/:id/apercu-horaire/proposition", requireAdmin, asyncHandler(propositionPeriode));
// Traitement des conflits, une fois la période confirmée
router.post("/:id/apercu-horaire/a-reprogrammer", requireAdmin, aReprogrammerPeriode);
router.post("/:id/apercu-horaire/garder", requireAdmin, garderPeriode);

// ✏️ Écriture
router.post("/", ECRIRE, validateEvenement(true), asyncHandler(createEvenement));
router.put("/:id", ECRIRE, validateEvenement(false), asyncHandler(updateEvenement));
// Une période saisonnière se confirme et se supprime par son contrôleur, les autres événements par le leur
router.patch("/:id/confirmer", ECRIRE, validateConfirmationEvenement, siPeriodeSaisonniere(confirmerPeriode), asyncHandler(confirmerEvenement));
router.delete("/:id", ECRIRE, siPeriodeSaisonniere(supprimerPeriode), asyncHandler(deleteEvenement));

export default router;
