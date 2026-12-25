// Rôle : routes des documents (/api/documents, /api/documents/verification/:code) : gérer les modèles et le registre, puis vérifier sans session par code.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { delivrerReleveAcademique } from "../services/documents/relevesAcademiques.js";
import { ErreurMetier } from "../services/planning/enseignements.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { creerModele, detailDocument, emettreDocument, listeDocuments, listeModeles, modifierModele } from "../services/documents/delivrance.js";
import { revoquerDocument } from "../services/documents/revocation.js";
import { archiverDocument, lireArchiveDocument } from "../services/documents/archive.js";
import { verifierParCode } from "../services/documents/verification.js";
import { contexteDe } from "../services/journalSecurite.js";

/**
 * Documents vérifiables (DOC-01, docs/conception/documents/doc-01-certificats.md ; DOC-02,
 * docs/conception/documents/doc-02-diplomes.md) :
 *  - GET  /api/documents/modeles        les modèles de l'école (administration)
 *  - POST /api/documents/modeles        { code_type, titre, corps_modele, validite_jours?, champs_publics? }
 *  - PUT  /api/documents/modeles/:id    modification d'un modèle
 *  - GET  /api/documents                le registre (administration : tout ; étudiant : le sien)
 *  - POST /api/documents                { id_modele, id_user, filiere?, mention? } délivre
 *  - POST /api/documents/releves-academiques délivre le relevé d’une publication (scolarité)
 *  - GET  /api/documents/:id            un document (administration, ou la personne concernée)
 *  - POST /api/documents/:id/revocation { motif } révoque (administration, définitif)
 *  - POST /api/documents/:id/archive    dépose ou redépose l'archive HTML (administration)
 *  - GET  /api/documents/:id/archive    relit l'archive HTML (administration, pièce jointe)
 *
 * Le routeur public de vérification est plus bas : monté avant CSRF et les gardes de session.
 */
const router = express.Router();

router.use(authenticateToken);
router.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
});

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

router.post("/releves-academiques", exigerDroit("notes.releve.delivrer"), planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    try {
        res.status(201).json(await delivrerReleveAcademique(req.user, req.body));
    } catch (erreur) {
        if (erreur instanceof ErreurMetier) throw erreur;
        throw new Error("Le service des relevés académiques est indisponible.");
    }
}));

router.get("/:id", planification(async (req, res) => {
    res.json(await detailDocument(req.user, idDe(req)));
}));

// Révocation DOC-02 : le registre choisit le droit selon le type de document.
router.post("/:id/revocation", planification(async (req, res) => {
    res.json(await revoquerDocument(req.user, idDe(req), req.body ?? {}, contexteDe(req)));
}));

// « Archiver à nouveau » (DOC-02, Q8) : même rendu, même clé ; l'échec du stockage se voit ici
router.post("/:id/archive", planification(async (req, res) => {
    res.json(await archiverDocument(req.user, idDe(req)));
}));

/**
 * Relecture de l'archive HTML : servie en pièce jointe, jamais rendue dans l'origine du site — le
 * HTML est échappé à la génération, et ces en-têtes ferment la porte à tout ce qui ne serait pas
 * du document (plan DOC-02, § 7).
 */
router.get("/:id/archive", planification(async (req, res) => {
    const html = await lireArchiveDocument(req.user, idDe(req));
    res.set("Content-Type", "text/html; charset=utf-8");
    res.set("Content-Disposition", `attachment; filename="document-${idDe(req)}.html"`);
    res.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    res.set("X-Content-Type-Options", "nosniff");
    res.send(html);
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
