import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { exigerBibliotheque } from "../services/etablissement/fonctionnalites.js";
import { TAILLE_MAX_DOCUMENT, TYPES_FICHIER_DOCUMENT } from "../services/bibliotheque/fichiers.js";
import { deposerDocument } from "../services/bibliotheque/depot.js";
import { detailDocument, lienDeTelechargement, listerDocuments, mesDepots, retirerDocument } from "../services/bibliotheque/consultation.js";
import { fileDeModeration, modererDocument } from "../services/bibliotheque/moderation.js";
import { noterDocument } from "../services/bibliotheque/notes.js";

/**
 * Bibliothèque : l'API des documents (BIB-06, contrat docs/api/bibliotheque.md) :
 *  - GET    /api/bibliotheque/documents                     liste, filtres, recherche, tri
 *  - GET    /api/bibliotheque/documents/:uid               détail, avec le poids du fichier
 *  - GET    /api/bibliotheque/documents/:uid/telechargement  lien signé de 5 minutes
 *  - POST   /api/bibliotheque/documents                    dépôt : corps brut PDF, Word ou PowerPoint, 20 Mo au plus
 *  - GET    /api/bibliotheque/mes-depots                   ses propres dépôts, tous statuts
 *  - DELETE /api/bibliotheque/documents/:uid               retrait (auteur, administration)
 *  - GET    /api/bibliotheque/moderation                   file d'attente (administration, enseignants)
 *  - POST   /api/bibliotheque/documents/:uid/moderation    publier ou refuser
 *  - PUT    /api/bibliotheque/documents/:uid/note          note de 1 à 5
 */
const router = express.Router();

router.use(authenticateToken);

// La Bibliothèque s'ouvre école par école (décision du chef du 29 nov., migration 0092) : fermée,
// toutes ses routes répondent 503, comme ClassQuiz éteint. Aucune route ne l'ouvre : c'est un
// geste d'exploitation (DEPLOIEMENT.md).
router.use(asyncHandler(async (req, res, next) => {
    await exigerBibliotheque();
    next();
}));

// 30 dépôts par heure et par compte, comme l'espace de cours
const limiteDepots = createRateLimiter({
    nom: "depots-bibliotheque",
    persistant: true,
    windowMs: 60 * 60 * 1000,
    max: 30,
    keyGenerator: (req) => req.user?.id_user ?? null,
    message: "Trop de dépôts en une heure : réessayez plus tard.",
});

// ── Lecture ────────────────────────────────────────────────────────────
router.get("/documents", planification(async (req, res) => {
    res.json(await listerDocuments(req.user, req.query));
}));

router.get("/mes-depots", planification(async (req, res) => {
    res.json(await mesDepots(req.user, req.query));
}));

router.get("/moderation", planification(async (req, res) => {
    res.json(await fileDeModeration(req.user, req.query));
}));

router.get("/documents/:uid", planification(async (req, res) => {
    res.json(await detailDocument(req.user, req.params.uid));
}));

router.get("/documents/:uid/telechargement", planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json(await lienDeTelechargement(req.user, req.params.uid));
}));

// ── Dépôt ──────────────────────────────────────────────────────────────
// Corps brut limité à 20 Mo (+ marge) ; au-delà, 413 avant toute lecture en base
const corpsBrut = express.raw({ type: TYPES_FICHIER_DOCUMENT, limit: TAILLE_MAX_DOCUMENT + 1024 });
const lireCorps = (req, res, next) =>
    corpsBrut(req, res, (err) => {
        if (!err) return next();
        const trop = err.status === 413;
        return res.status(trop ? 413 : 400).json({ message: trop ? "Document : 20 Mo au plus" : "Fichier illisible", code: trop ? "TROP_VOLUMINEUX" : "REQUETE_INVALIDE" });
    });

router.post(
    "/documents",
    limiteDepots,
    lireCorps,
    planification(async (req, res) => {
        const contenu = Buffer.isBuffer(req.body) ? req.body : null;
        res.status(201).json(await deposerDocument(req.user, { contenu, type_mime: req.get("Content-Type"), nom: req.query.nom, champs: req.query }));
    })
);

router.delete("/documents/:uid", planification(async (req, res) => {
    await retirerDocument(req.user, req.params.uid);
    res.status(204).end();
}));

// ── Modération et note ─────────────────────────────────────────────────
router.post("/documents/:uid/moderation", planification(async (req, res) => {
    res.json(await modererDocument(req.user, req.params.uid, req.body ?? {}));
}));

router.put("/documents/:uid/note", planification(async (req, res) => {
    res.json(await noterDocument(req.user, req.params.uid, req.body?.note));
}));

export default router;
