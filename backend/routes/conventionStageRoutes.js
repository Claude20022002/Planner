// Rôle : routes des conventions de stage (/api/conventions-stage) : créer, lire, modifier, déposer, signer, refuser ou supprimer une convention.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import {
    conventionsVisibles,
    creerConvention,
    deposerConvention,
    detailConvention,
    modifierConvention,
    refuserConvention,
    signerConvention,
    supprimerConvention,
} from "../services/stages/conventions.js";
import remisesStageRoutes from "./remisesStageRoutes.js";

/**
 * Conventions de stage (STA-02, lot 1) :
 *  - GET    /api/conventions-stage                  les siennes (étudiant), ou celles de ses filières (responsable)
 *  - POST   /api/conventions-stage                  création en brouillon, tuteur compris
 *  - GET    /api/conventions-stage/:id              une convention ; celle d'un autre étudiant : 404
 *  - PUT    /api/conventions-stage/:id              modification (auteur, brouillon ou refusée)
 *  - POST   /api/conventions-stage/:id/depot        brouillon → déposée
 *  - POST   /api/conventions-stage/:id/signature    déposée → signée (administration, responsable de filière)
 *  - POST   /api/conventions-stage/:id/refus        déposée → refusée, motif obligatoire
 *  - DELETE /api/conventions-stage/:id              suppression tant que rien n'est déposé
 */
const router = express.Router();

router.use(authenticateToken);
router.use(remisesStageRoutes);

const idConvention = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/", planification(async (req, res) => {
    res.json({ data: await conventionsVisibles(req.user, req.query) });
}));

router.post("/", planification(async (req, res) => {
    res.status(201).json(await creerConvention(req.user, req.body ?? {}));
}));

router.get("/:id", planification(async (req, res) => {
    res.json(await detailConvention(req.user, idConvention(req)));
}));

router.put("/:id", planification(async (req, res) => {
    res.json(await modifierConvention(req.user, idConvention(req), req.body ?? {}));
}));

router.post("/:id/depot", planification(async (req, res) => {
    res.json(await deposerConvention(req.user, idConvention(req)));
}));

router.post("/:id/signature", planification(async (req, res) => {
    res.json(await signerConvention(req.user, idConvention(req)));
}));

router.post("/:id/refus", planification(async (req, res) => {
    res.json(await refuserConvention(req.user, idConvention(req), req.body?.motif));
}));

router.delete("/:id", planification(async (req, res) => {
    await supprimerConvention(req.user, idConvention(req));
    res.status(204).end();
}));

export default router;
