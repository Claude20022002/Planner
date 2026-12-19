// Rôle : routes des demandes de documents (/api/demandes-documents) : créer, suivre, retirer, traiter et délivrer les demandes.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { repondreErreur } from "../utils/erreurs.js";
import { planification } from "../utils/erreursPlanning.js";
import { lireDepot } from "../utils/depotFichier.js";
import { normaliserType } from "../utils/fichiers.js";
import { envoyerPieceJointe } from "../utils/piecesJointesPrivees.js";
import { lirePdfDemande, REGLES_PDF_DEMANDE } from "../services/documents/fichierDemande.js";
import { modifierReglageCatalogue, reglagesCatalogue } from "../services/documents/fraisDemande.js";
import { DROIT_TRAITER_DEMANDES } from "../services/habilitations/droitsDocuments.js";
import {
    bloquerDemande,
    creerDemande,
    debloquerDemande,
    delivrerDemande,
    detailDemande,
    listeDemandes,
    listeModelesDemandables,
    prendreDemande,
    refuserDemande,
    reprendreDemande,
    retirerDemande,
} from "../services/documents/demandes.js";

const router = express.Router();
const traiter = exigerDroit(DROIT_TRAITER_DEMANDES);
const lirePdf = lireDepot(REGLES_PDF_DEMANDE);
const lireSiPdf = (req, res, next) => normaliserType(req.get("Content-Type")) === "application/pdf"
    ? lirePdf(req, res, next) : next();

router.use(authenticateToken);

const idDe = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/modeles", planification(async (req, res) => {
    res.json({ data: await listeModelesDemandables(req.user) });
}));

router.get("/catalogue/reglages", requireAdmin, planification(async (req, res) => {
    res.set("Cache-Control", "no-store").json({ data: await reglagesCatalogue(req.user) });
}));

router.put("/catalogue/reglages/:code", requireAdmin, planification(async (req, res) => {
    res.json(await modifierReglageCatalogue(req.user, req.params.code, req.body));
}));

router.get("/", planification(async (req, res) => {
    res.json({ data: await listeDemandes(req.user, req.query) });
}));

router.post("/", planification(async (req, res) => {
    res.status(201).json(await creerDemande(req.user, req.body ?? {}));
}));

router.get("/:id", planification(async (req, res) => {
    res.json(await detailDemande(req.user, idDe(req)));
}));

router.post("/:id/retirer", planification(async (req, res) => {
    res.json(await retirerDemande(req.user, idDe(req)));
}));

router.post("/:id/prendre", traiter, planification(async (req, res) => {
    res.json(await prendreDemande(req.user, idDe(req)));
}));

router.post("/:id/bloquer", traiter, planification(async (req, res) => {
    res.json(await bloquerDemande(req.user, idDe(req), req.body ?? {}));
}));

router.post("/:id/debloquer", traiter, planification(async (req, res) => {
    res.json(await debloquerDemande(req.user, idDe(req)));
}));

router.post("/:id/refuser", traiter, planification(async (req, res) => {
    res.json(await refuserDemande(req.user, idDe(req), req.body ?? {}));
}));

router.post("/:id/delivrer", traiter, lireSiPdf, planification(async (req, res) => {
    const frais = req.query.frais_regles;
    const donnees = Buffer.isBuffer(req.body) ? {
        mode: "fichier",
        depot: { contenu: req.body, nom: req.query.nom, type: req.get("Content-Type") },
        frais_regles: frais === "true" || frais === "false" ? frais === "true" : frais,
    } : req.body ?? {};
    try {
        res.json(await delivrerDemande(req.user, idDe(req), donnees));
    } catch (erreur) {
        if (erreur?.status !== 409 || erreur.code !== "BULLETIN_CONTEXTE_REQUIS") throw erreur;
        repondreErreur(res, 409, erreur.message, { code: erreur.code, donnees: { semestres: erreur.semestres } });
    }
}));

router.post("/:id/reprendre", traiter, planification(async (req, res) => {
    res.json(await reprendreDemande(req.user, idDe(req)));
}));

router.get("/:id/fichier", planification(async (req, res) => {
    envoyerPieceJointe(req, res, await lirePdfDemande(req.user, idDe(req)));
}));

export default router;
