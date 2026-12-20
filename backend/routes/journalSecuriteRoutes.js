// Rôle : routes du journal de sécurité (/api/journal-securite) : permettre à l'administration de lire les événements et leurs filtres.
import express from "express";
import { authenticateToken, asyncHandler } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { EVENEMENTS, lireJournal } from "../services/journalSecurite.js";

const router = express.Router();

// Journal de sécurité (ADM-01, annexe R220 et R221) : consultation seule, réservée à
// l'administrateur système (`journal.lire` n'a que SYS) ; le journal s'écrit par les services,
// jamais par une route
router.use(authenticateToken, exigerDroit("journal.lire"));

// GET /api/journal-securite?id_user=&evenement=&du=AAAA-MM-JJ&au=AAAA-MM-JJ&page=&par_page= (100 au plus)
router.get("/", asyncHandler(async (req, res) => res.json(await lireJournal(req.query))));

// Types d'événements (filtre de l'écran)
router.get("/evenements", (req, res) => res.json(EVENEMENTS));

export default router;
