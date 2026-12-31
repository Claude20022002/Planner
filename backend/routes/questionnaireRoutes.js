// Rôle : routes des questionnaires non notés (/api/questionnaires), côté étudiant : liste « À remplir », lecture, envoi, modification et médias.
import express from "express";
import { authenticateToken } from "../middleware/index.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { corpsErreur } from "../utils/erreurs.js";
import { identifiantInvalide, lireIdentifiant } from "../utils/identifiantAdresse.js";
import { lireEnvoi } from "../services/studio/entreesQuestionnaire.js";
import { diffuserMedia } from "../services/studio/medias.js";
import { lireQuestionnaire, listerARemplir, mediaDuQuestionnaire, modifierReponse, repondre } from "../services/studio/reponsesQuestionnaire.js";

/**
 * Répondre à un questionnaire non noté (QJE-14c, § 4.5).
 *  - GET  /api/questionnaires/a-remplir?id_cours=      ouverts dans mes classes, avec « déjà répondu »
 *  - GET  /api/questionnaires/:id                      sections, questions, et ma réponse si elle se modifie
 *  - POST /api/questionnaires/:id/reponses { reponses } envoyer
 *  - PUT  /api/questionnaires/:id/reponses { reponses } modifier (nominatif, si l'auteur l'a permis)
 *  - GET  /api/questionnaires/:id/medias/:idMedia      image ou son d'une question (Range accepté)
 */
const router = express.Router();
router.use(authenticateToken);
// Droit des passations (annexe R244 à R250). Le rôle étudiant et la classe se vérifient dans le service.
router.use(exigerDroit("jeux.jouer"));

for (const nom of ["id", "idMedia"]) router.param(nom, (req, res, next, valeur) => (lireIdentifiant(valeur) === null ? identifiantInvalide(res) : next()));

const limiteEnvois = createRateLimiter({
    nom: "questionnaire-envoi",
    persistant: true,
    windowMs: 15 * 60 * 1000,
    max: 30,
    keyGenerator: (req) => (req.user ? `user:${req.user.id_user}` : null),
    message: "Trop d'envois : réessayez dans quelques minutes.",
});

const route = (fn, statut = 200) => planification(async (req, res) => res.status(statut).json(await fn(req)));

/** Un envoi incomplet rend la liste des questions à compléter, pour y mener l'étudiant. */
const envoi = (fn, statut) => planification(async (req, res) => {
    try {
        res.status(statut).json(await fn(req.user, req.params.id, lireEnvoi(req.body)));
    } catch (erreur) {
        if (erreur.code !== "OBLIGATOIRE_MANQUANT") throw erreur;
        res.status(erreur.status).json(corpsErreur(erreur.status, erreur.message, { code: erreur.code, donnees: { questions: erreur.questions } }));
    }
});

router.get("/a-remplir", route((req) => listerARemplir(req.user, req.query)));
router.get("/:id", route((req) => lireQuestionnaire(req.user, req.params.id)));
router.post("/:id/reponses", limiteEnvois, envoi(repondre, 201));
router.put("/:id/reponses", limiteEnvois, envoi(modifierReponse, 200));
router.get("/:id/medias/:idMedia", planification(async (req, res) => diffuserMedia(req, res, await mediaDuQuestionnaire(req.user, req.params.id, req.params.idMedia))));

export default router;
