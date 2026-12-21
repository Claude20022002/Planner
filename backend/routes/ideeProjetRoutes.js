// Rôle : routes des idées de projet (/api/idees-projet) : lire les idées publiées, déposer une idée ou demander des idées à l'IA.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { creditsIdees, demanderIdees, deposerIdee, ideesPubliees, retirerIdee } from "../services/stages/idees.js";

/**
 * Idées de projet (STA-03, espace Carrière) :
 *  - GET    /api/idees-projet?q=&page=1          les idées publiées, 12 par page
 *  - POST   /api/idees-projet                    { titre, description, id_filiere, niveau, semaines, difficulte }
 *  - POST   /api/idees-projet/ia                 { id_filiere, niveau, centres_interet } : trois idées au plus
 *  - GET    /api/idees-projet/credits            les générations restantes aujourd'hui
 *  - POST   /api/idees-projet/:id/retrait        l'auteur, ou l'administration
 */
const router = express.Router();

router.use(authenticateToken);

const idIdee = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/", planification(async (req, res) => {
    res.json(await ideesPubliees(req.user, req.query));
}));

router.post("/", planification(async (req, res) => {
    res.status(201).json(await deposerIdee(req.user, req.body ?? {}));
}));

// Monté avant « /:id/retrait » : un segment littéral prime sur un segment dynamique de même longueur
router.post("/ia", planification(async (req, res) => {
    res.status(201).json(await demanderIdees(req.user, req.body ?? {}));
}));

router.get("/credits", planification(async (req, res) => {
    res.json(await creditsIdees(req.user));
}));

router.post("/:id/retrait", planification(async (req, res) => {
    res.json(await retirerIdee(req.user, idIdee(req)));
}));

export default router;
