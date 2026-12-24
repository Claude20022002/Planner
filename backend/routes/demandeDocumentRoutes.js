// Rôle : routes des demandes de documents (/api/demandes-documents) : créer, suivre, retirer, traiter et délivrer les demandes.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { repondreErreur } from "../utils/erreurs.js";
import { planification } from "../utils/erreursPlanning.js";
import { lireDepot } from "../utils/depotFichier.js";
import { normaliserType } from "../utils/fichiers.js";
import { envoyerPieceJointe } from "../utils/piecesJointesPrivees.js";
import { lirePdfDemande, REGLES_PDF_DEMANDE } from "../services/documents/fichierDemande.js";
import { modifierReglageCatalogue, reglagesCatalogue } from "../services/documents/fraisDemande.js";
import { catalogueEnseignant } from "../services/documents/demandesEnseignants.js";
import { contexteDe } from "../services/journalSecurite.js";
import {
    bloquerDemande,
    deposerDemande,
    debloquerDemande,
    delivrerDemande,
    detailDemande,
    listeDemandes,
    listeModelesDemandables,
    prendreDemande,
    refuserDemande,
    reprendreDemande,
    retirerDemande,
    verifierTraitement,
} from "../services/documents/demandes.js";

const router = express.Router();
const lirePdf = lireDepot(REGLES_PDF_DEMANDE);
const lireSiPdf = (req, res, next) => normaliserType(req.get("Content-Type")) === "application/pdf"
    ? lirePdf(req, res, next) : next();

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
    res.json({ data: await listeModelesDemandables(req.user) });
}));

router.get("/catalogue/enseignant", planification(async (req, res) => {
    res.json(await catalogueEnseignant(req.user));
}));

router.get("/catalogue/reglages", requireAdmin, planification(async (req, res) => {
    res.json({ data: await reglagesCatalogue(req.user) });
}));

router.put("/catalogue/reglages/:code", requireAdmin, planification(async (req, res) => {
    res.json(await modifierReglageCatalogue(req.user, req.params.code, req.body));
}));

router.get("/", planification(async (req, res) => {
    res.json({ data: await listeDemandes(req.user, req.query) });
}));

router.post("/", planification(async (req, res) => {
    const { statut, demande } = await deposerDemande(req.user, req.body ?? {}, contexteDe(req));
    res.status(statut).json(demande);
}));

router.get("/:id", planification(async (req, res) => {
    res.json(await detailDemande(req.user, idDe(req)));
}));

router.post("/:id/retirer", planification(async (req, res) => {
    res.json(await retirerDemande(req.user, idDe(req), contexteDe(req)));
}));

router.post("/:id/prendre", planification(async (req, res) => {
    res.json(await prendreDemande(req.user, idDe(req), contexteDe(req)));
}));

router.post("/:id/bloquer", planification(async (req, res) => {
    res.json(await bloquerDemande(req.user, idDe(req), req.body ?? {}, contexteDe(req)));
}));

router.post("/:id/debloquer", planification(async (req, res) => {
    res.json(await debloquerDemande(req.user, idDe(req), contexteDe(req)));
}));

router.post("/:id/refuser", planification(async (req, res) => {
    res.json(await refuserDemande(req.user, idDe(req), req.body ?? {}, contexteDe(req)));
}));

const autoriserDepot = (req, _res, next) => {
    verifierTraitement(req.user, idDe(req)).then(() => next(), (erreur) => {
        void planification(async () => { throw erreur; })(req, _res, next);
    });
};

router.post("/:id/delivrer", autoriserDepot, lireSiPdf, planification(async (req, res) => {
    const frais = req.query.frais_regles;
    const donnees = Buffer.isBuffer(req.body) ? {
        mode: "fichier",
        depot: { contenu: req.body, nom: req.query.nom, type: req.get("Content-Type") },
        ...(frais === undefined ? {} : { frais_regles: frais === "true" || frais === "false" ? frais === "true" : frais }),
    } : req.body ?? {};
    try {
        res.json(await delivrerDemande(req.user, idDe(req), donnees, contexteDe(req)));
    } catch (erreur) {
        if (erreur?.status !== 409 || erreur.code !== "BULLETIN_CONTEXTE_REQUIS") throw erreur;
        repondreErreur(res, 409, erreur.message, { code: erreur.code, donnees: { semestres: erreur.semestres } });
    }
}));

router.post("/:id/reprendre", planification(async (req, res) => {
    res.json(await reprendreDemande(req.user, idDe(req), contexteDe(req)));
}));

router.get("/:id/fichier", planification(async (req, res) => {
    envoyerPieceJointe(req, res, await lirePdfDemande(req.user, idDe(req)));
}));

export default router;
