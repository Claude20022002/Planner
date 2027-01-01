// Rôle : routes de « Je suis perdu » (COU-20) : lire, signaler, retirer. Aucune donnée dans le corps ni dans l'adresse, hors la classe.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { ErreurMetier } from "../services/planning/enseignements.js";
import { lireSignaux, retirerPerdu, signalerPerdu } from "../services/cours/signaux.js";
import { planification } from "../utils/erreursPlanning.js";

const router = express.Router();
const CHEMIN = "/classes/:idCours/:idGroupe/perdu";
const NUMERO = /^[1-9]\d{0,9}$/;

const estVide = (objet) => objet === undefined || objet === null || (typeof objet === "object" && !Array.isArray(objet) && !Object.keys(objet).length);

const traiter = (service) => planification(async (req, res) => {
    const { idCours, idGroupe } = req.params;
    if (!NUMERO.test(idCours) || !NUMERO.test(idGroupe)) throw new ErreurMetier("Classe illisible", 400);
    if (!estVide(req.body) || !estVide(req.query)) throw new ErreurMetier("Cette action n'attend aucune donnée", 400, "CHAMP_INCONNU");
    res.set("Cache-Control", "no-store").json(await service(req.user, idCours, idGroupe));
});

router.route(CHEMIN)
    .get(authenticateToken, traiter((user, cours, groupe) => lireSignaux(user, cours, groupe)))
    .put(authenticateToken, traiter((user, cours, groupe) => signalerPerdu(user, cours, groupe)))
    .delete(authenticateToken, traiter((user, cours, groupe) => retirerPerdu(user, cours, groupe)));

export default router;
