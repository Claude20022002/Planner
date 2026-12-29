// Rôle : routes des jeux (/api/jeux) : gérer le profil, la progression, les défis, les simulations et les propositions pour les enseignants et étudiants.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import {
    accueilJeux,
    choisirAvatar,
    enregistrerReussite,
    modulesDuJeu,
    progressionDuJeu,
    proposerDansModule,
    retirerDuModule,
} from "../services/jeux/jeux.js";
import { suiviDuModule } from "../services/jeux/suivi.js";
import { historiqueEnseignant } from "../services/jeux/historique.js";
import { essayerSimulation, voirSolutionSimulation } from "../services/jeux/simulations.js";

/**
 * Jeux intégrés à Planner (terminal Linux…), pour les étudiants, les enseignants et les intervenants :
 * l'administration ne gère pas les jeux. Les quiz en direct restent dans ClassQuiz (/api/quiz).
 *  - GET  /api/jeux                              mon personnage, catalogue, progression et jeux de mes modules
 *  - GET  /api/jeux/historique                    petit historique de l'enseignant (quiz, devoirs, défis)
 *  - PUT  /api/jeux/profil                       { avatar } : choisir mon personnage
 *  - GET  /api/jeux/:code/progression            défis que j'ai réussis
 *  - POST /api/jeux/:code/defis/:id/reussite     { indices, commandes } : rejoue la partie, enregistre la réussite
 *  - GET  /api/jeux/:code/modules                modules où le jeu est proposé (enseignants)
 *  - POST /api/jeux/:code/modules                { id_cours } : proposer le jeu dans un module
 *  - DELETE /api/jeux/:code/modules/:idCours     retirer le jeu d'un module
 *  - GET  /api/jeux/:code/modules/:idCours/suivi progression des étudiants du module
 */
const router = express.Router();

router.use(authenticateToken);
// Droit nommé (ADM-01, annexe R209 à R219) : enseignant, intervenant, étudiant. Le partage des
// objets reste dans les services (services/jeux) : l'élève ne lit que ses modules et sa session,
// l'enseignant et l'intervenant n'animent que les leurs.
router.use(exigerDroit("jeux.jouer"));

// Le serveur rejoue la partie à chaque réussite : 120 par quart d'heure et par compte, soit près de
// deux fois le nombre de défis du terminal
const limiteReussites = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 120,
    keyGenerator: (req) => (req.user ? `user:${req.user.id_user}` : null),
    message: "Trop de défis envoyés : réessayez dans quelques minutes.",
});

router.get("/", planification(async (req, res) => {
    res.json(await accueilJeux(req.user, { inclureIntervenant: true }));
}));

router.get("/historique", planification(async (req, res) => {
    res.json({ data: await historiqueEnseignant(req.user) });
}));

router.put("/profil", planification(async (req, res) => {
    res.json(await choisirAvatar(req.user, req.body?.avatar));
}));

router.get("/:code/progression", planification(async (req, res) => {
    res.json(await progressionDuJeu(req.user, req.params.code));
}));

router.post("/:code/defis/:idDefi/reussite", limiteReussites, planification(async (req, res) => {
    const resultat = await enregistrerReussite(req.user, req.params.code, req.params.idDefi, req.body?.indices, req.body?.commandes);
    res.status(resultat.cree ? 201 : 200).json(resultat);
}));

// Le serveur évalue les réponses soumises ; les points fournis par le client ne sont jamais utilisés.
router.post("/:code/defis/:idDefi/essais", planification(async (req, res) => {
    const resultat = await essayerSimulation(req.user, req.params.code, req.params.idDefi, req.body?.reponse);
    res.status(resultat.cree ? 201 : 200).json(resultat);
}));

/** Explicit solution viewing is persisted before the reference answer is returned. */
router.post('/:code/defis/:idDefi/solution', planification(async (req, res) => {
    res.json(await voirSolutionSimulation(req.user, req.params.code, req.params.idDefi, req.body));
}));

router.get("/:code/modules", planification(async (req, res) => {
    res.json({ data: await modulesDuJeu(req.user, req.params.code) });
}));

router.post("/:code/modules", planification(async (req, res) => {
    const resultat = await proposerDansModule(req.user, req.params.code, req.body?.id_cours, { but: req.body?.but, notion: req.body?.notion });
    res.status(resultat.cree ? 201 : 200).json(resultat);
}));

router.delete("/:code/modules/:idCours", planification(async (req, res) => {
    const retires = await retirerDuModule(req.user, req.params.code, req.params.idCours);
    res.json({ retires });
}));

router.get("/:code/modules/:idCours/suivi", planification(async (req, res) => {
    res.json(await suiviDuModule(req.user, req.params.code, req.params.idCours));
}));

export default router;
