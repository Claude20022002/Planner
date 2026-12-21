// Rôle : routes des anciens (/api/anciens) : lire et gérer les fiches d'anciens élèves, avec statistiques pour l'administration.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { annuaire, enregistrerFiche, maFiche, retirerFiche, retirerMaFiche, statistiques } from "../services/stages/anciens.js";

/**
 * Annuaire des anciens élèves (STA-04, espace Carrière) :
 *  - GET    /api/anciens                 les fiches vivantes de l'école, 20 par page
 *                                        (?filiere, ?promotion, ?secteur, ?recherche, ?page)
 *  - GET    /api/anciens/moi             sa fiche, même retirée
 *  - PUT    /api/anciens/moi             crée ou met à jour sa fiche, consentement obligatoire
 *  - DELETE /api/anciens/moi             retire sa fiche
 *  - GET    /api/anciens/statistiques    nombre de fiches par promotion et par filière (administration)
 *  - DELETE /api/anciens/:idUser         retire la fiche d'un membre de l'école (administration)
 */
const router = express.Router();

router.use(authenticateToken);

router.get("/", planification(async (req, res) => {
    res.json(await annuaire(req.query));
}));

router.get("/moi", planification(async (req, res) => {
    res.json(await maFiche(req.user));
}));

router.put("/moi", planification(async (req, res) => {
    const resultat = await enregistrerFiche(req.user, req.body ?? {});
    res.status(resultat.cree ? 201 : 200).json(resultat);
}));

router.delete("/moi", planification(async (req, res) => {
    res.json(await retirerMaFiche(req.user));
}));

router.get("/statistiques", requireAdmin, planification(async (req, res) => {
    res.json(await statistiques());
}));

router.delete("/:idUser", requireAdmin, planification(async (req, res) => {
    const id = Number(req.params.idUser);
    res.json(await retirerFiche(Number.isInteger(id) && id > 0 ? id : -1));
}));

export default router;
