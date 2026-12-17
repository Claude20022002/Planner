// Rôle : routes des demandes de documents (/api/demandes-documents) : créer, suivre, retirer, traiter et délivrer les demandes.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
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
    retirerDemande,
} from "../services/documents/demandes.js";

/**
 * Demandes de documents et leur suivi (DOC-03, docs/conception/documents/doc-03-demandes.md, § 4.1 ;
 * contrat : docs/api/documents.md). Les droits, les transitions et les alertes sont dans le service ;
 * ce routeur ne fait que traduire.
 *  - GET  /api/demandes-documents/modeles          modèles demandables et actifs (étudiant, administration)
 *  - POST /api/demandes-documents                  { id_modele, usage? } ; administration : + id_user (guichet)
 *  - GET  /api/demandes-documents                  ses demandes (étudiant) ; la file (administration, ?etat=)
 *  - GET  /api/demandes-documents/:id              une demande et sa frise (l'étudiant concerné, administration)
 *  - POST /api/demandes-documents/:id/retirer      l'étudiant, si envoyee ou bloquee
 *  - POST /api/demandes-documents/:id/prendre      administration
 *  - POST /api/demandes-documents/:id/bloquer      administration, { motif, texte }
 *  - POST /api/demandes-documents/:id/debloquer    administration
 *  - POST /api/demandes-documents/:id/refuser      administration, { motif, texte }
 *  - POST /api/demandes-documents/:id/delivrer     administration, { filiere?, mention? }
 */
const router = express.Router();

router.use(authenticateToken);

const idDe = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/modeles", planification(async (req, res) => {
    res.json({ data: await listeModelesDemandables(req.user) });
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

router.post("/:id/prendre", planification(async (req, res) => {
    res.json(await prendreDemande(req.user, idDe(req)));
}));

router.post("/:id/bloquer", planification(async (req, res) => {
    res.json(await bloquerDemande(req.user, idDe(req), req.body ?? {}));
}));

router.post("/:id/debloquer", planification(async (req, res) => {
    res.json(await debloquerDemande(req.user, idDe(req)));
}));

router.post("/:id/refuser", planification(async (req, res) => {
    res.json(await refuserDemande(req.user, idDe(req), req.body ?? {}));
}));

router.post("/:id/delivrer", planification(async (req, res) => {
    res.json(await delivrerDemande(req.user, idDe(req), req.body ?? {}));
}));

export default router;
