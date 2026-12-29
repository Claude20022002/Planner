// Rôle : routes des passations (/api/passations) : rejoindre un quiz, suivre les tentatives, enregistrer les réponses, rendre la copie et lire les médias.
import express from "express";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { diffuserMedia } from "../services/studio/medias.js";
import { commencer, enregistrerReponse, mediaDeTentative, mesTentatives, rejoindre, rendre, vueTentative } from "../services/studio/tentatives.js";

/**
 * Passer un quiz du Studio (étudiant ; l'enseignant pour l'aperçu de ses propres quiz).
 *  - POST /api/passations/rejoindre { code }              accueil du quiz : consignes, temps, tentatives
 *  - GET  /api/passations/mes-tentatives                  historique
 *  - POST /api/passations/sessions/:id/tentatives         { code? } commence (ou reprend) une tentative ; code exigé sans classe
 *  - GET  /api/passations/tentatives/:id                  la copie (questions sans les réponses justes)
 *  - PUT  /api/passations/tentatives/:id/reponses/:idq    { reponse?, marquee?, valider? } enregistrement immédiat
 *  - POST /api/passations/tentatives/:id/rendre           rend la copie → résultat selon le mode de correction
 *  - GET  /api/passations/tentatives/:id/medias/:idMedia  image, audio ou vidéo d'une question (Range accepté)
 */
const router = express.Router();
router.use(authenticateToken);
// Droit nommé (ADM-01, annexe R244 à R250) : étudiant, et l'enseignant ou l'intervenant sur son
// propre quiz d'aperçu. La classe et la tentative se vérifient dans services/studio/tentatives.js.
router.use(exigerDroit("jeux.jouer"));

const parCompte = (req) => (req.user ? `user:${req.user.id_user}` : null);
// La route déclarée, et non l'adresse reçue : Express accepte aussi /Rejoindre/
const aLAccueil = (req) => req.route.path === "/rejoindre";

// Un code se devine en essayant : 20 essais par quart d'heure et par compte, à l'accueil et au début
// d'un quiz ensemble. Un début sans code n'essaie rien ; un début réussi ne compte pas.
const limiteCodes = createRateLimiter({
    nom: "passation-code",
    persistant: true,
    windowMs: 15 * 60 * 1000,
    max: 20,
    keyGenerator: (req) => (aLAccueil(req) || req.body?.code !== undefined ? parCompte(req) : null),
    skipSuccessfulRequests: (req) => !aLAccueil(req),
    message: "Trop de codes essayés : réessayez dans quelques minutes.",
});

const route = (fn, statut = 200) => planification(async (req, res) => res.status(statut).json(await fn(req)));

router.post("/rejoindre", limiteCodes, route((req) => rejoindre(req.user, req.body?.code)));
router.get("/mes-tentatives", route((req) => mesTentatives(req.user)));
router.post("/sessions/:id/tentatives", limiteCodes, route((req) => commencer(req.user, req.params.id, req.body), 201));
router.get("/tentatives/:id", route((req) => vueTentative(req.user, req.params.id)));
router.put("/tentatives/:id/reponses/:idq", route((req) => enregistrerReponse(req.user, req.params.id, req.params.idq, req.body ?? {})));
router.post("/tentatives/:id/rendre", route((req) => rendre(req.user, req.params.id)));
router.get("/tentatives/:id/medias/:idMedia", planification(async (req, res) => diffuserMedia(req, res, await mediaDeTentative(req.user, req.params.id, req.params.idMedia))));

export default router;
