// Rôle : routes des contraintes du moteur (/api/moteur/contraintes) : lire les gabarits et profils, puis vérifier les contraintes pour l'administration.
import express from "express";
import { getContraintes, getGabarits, getProfilContraintes, postVerifierContraintes } from "../controllers/moteurContraintesController.js";
import { authenticateToken, asyncHandler } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";

/**
 * Contraintes déclarées par l'école (MOT-13a), montées sous /api/moteur.
 * ADM-01 (annexe R222 à R225) : la direction les lit et les vérifie à blanc, le responsable de
 * planification à portée école aussi (V12, réponse 6c) ; `moteur.lire` et `moteur.verifier` portent
 * ces deux entrées, l'administrateur système ne les a pas.
 */
const router = express.Router();
router.use(authenticateToken);

router.get("/gabarits", exigerDroit("moteur.lire"), asyncHandler(getGabarits));
router.get("/contraintes", exigerDroit("moteur.lire"), asyncHandler(getContraintes));
router.get("/contraintes/profil", exigerDroit("moteur.lire"), asyncHandler(getProfilContraintes));
// Vérification à blanc d'un jeu de contraintes : lecture seule sur les données, d'où `moteur.verifier`
router.post("/contraintes/verifier", exigerDroit("moteur.verifier"), asyncHandler(postVerifierContraintes));

export default router;
