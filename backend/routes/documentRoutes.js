import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { creerModele, detailDocument, emettreDocument, listeDocuments, listeModeles, modifierModele } from "../services/documents/delivrance.js";
import { verifierParCode } from "../services/documents/verification.js";

/**
 * Documents vérifiables (DOC-01, docs/conception/documents/doc-01-certificats.md) :
 *  - GET  /api/documents/modeles        les modèles de l'école (administration)
 *  - POST /api/documents/modeles        { code_type, titre, corps_modele, validite_jours? }
 *  - PUT  /api/documents/modeles/:id    modification d'un modèle
 *  - GET  /api/documents                le registre (administration : tout ; étudiant : le sien)
 *  - POST /api/documents                { id_modele, id_user, filiere?, mention? } délivre
 *  - GET  /api/documents/:id            un document (administration, ou la personne concernée)
 *
 * Le routeur public de vérification est plus bas : monté avant CSRF et les gardes de session.
 */
const router = express.Router();

router.use(authenticateToken);

const idDe = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/modeles", planification(async (req, res) => {
    res.json({ data: await listeModeles(req.user) });
}));

router.post("/modeles", planification(async (req, res) => {
    res.status(201).json(await creerModele(req.user, req.body ?? {}));
}));

router.put("/modeles/:id", planification(async (req, res) => {
    res.json(await modifierModele(req.user, idDe(req), req.body ?? {}));
}));

router.get("/", planification(async (req, res) => {
    res.json({ data: await listeDocuments(req.user, req.query) });
}));

router.post("/", planification(async (req, res) => {
    res.status(201).json(await emettreDocument(req.user, req.body ?? {}));
}));

router.get("/:id", planification(async (req, res) => {
    res.json(await detailDocument(req.user, idDe(req)));
}));

export default router;

/**
 * Vérification publique d'un document par son code : sans compte, donc montée avant CSRF et avant
 * les gardes de session (app.js). Un code se devine mal, mais rien ne doit permettre de balayer le
 * registre : 60 vérifications par quart d'heure et par adresse, réponse non mise en cache, noindex.
 */
export const documentsPubliques = express.Router();

const limiteurVerification = createRateLimiter({
    nom: "documents-verification",
    persistant: true,
    windowMs: 15 * 60 * 1000,
    max: 60,
    message: "Trop de vérifications, veuillez réessayer dans quelques minutes.",
});

documentsPubliques.get(
    "/:code",
    limiteurVerification,
    (req, res, next) => {
        res.set("Cache-Control", "no-store");
        res.set("X-Robots-Tag", "noindex");
        next();
    },
    planification(async (req, res) => {
        res.json(await verifierParCode(req.params.code));
    })
);
