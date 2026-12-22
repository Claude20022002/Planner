// Rôle : routes des devoirs (/api/devoirs) : lire les quiz disponibles, gérer les devoirs quiz et monter les routes des devoirs fichier.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { aDroit } from "../services/habilitations/matrice.js";
import { planification } from "../utils/erreursPlanning.js";
import {
    creerDevoir,
    devoirsDe,
    quizDisponibles,
    rendreDevoir,
    resultatsDuDevoir,
    sujetDuDevoir,
    supprimerDevoir,
} from "../services/quiz/devoirs.js";
import { exigerDevoirsActifs } from "../services/quiz/devoirsActifs.js";
import devoirFichierRoutes from "./devoirFichierRoutes.js";

/**
 * Devoirs notés : un quiz ClassQuiz corrigé par Planner (phase Q), derrière DEVOIRS_ACTIFS.
 * Les devoirs « fichier » (COU-02) sont dans devoirFichierRoutes, derrière DEVOIRS_FICHIER_ACTIFS.
 *  - GET    /api/devoirs/quiz-disponibles  mes quiz ClassQuiz (enseignant)
 *  - GET    /api/devoirs/fichiers          devoirs fichier (DEVOIRS_FICHIER_ACTIFS)
 *  - GET    /api/devoirs                   mes devoirs quiz (étudiant) ou ceux que j'ai donnés (enseignant)
 *  - POST   /api/devoirs                   { quiz_id, id_cours, id_groupe?, date_limite }
 *  - GET    /api/devoirs/:id               sujet (sans réponses), correction après la date limite
 *  - POST   /api/devoirs/:id/rendu         { reponses } : une copie, notée sur 20
 *  - GET    /api/devoirs/:id/resultats     notes des étudiants visés (enseignant)
 *  - DELETE /api/devoirs/:id               supprimer le devoir
 * Devoirs fermés (DEVOIRS_ACTIFS éteinte, lot D-2) : toutes répondent 503, sauf la première.
 *
 * ADM-01 (annexe adm-01-routes.md, R85 à R91) : `devoirs.lire` pour l'enseignant et le responsable
 * pédagogique (la liste, le sujet, les résultats) ; **`devoirs.ecrire` pour l'enseignant seul** (R87
 * donner un devoir, R91 le supprimer) ; `devoirs.rendre` pour l'étudiant (la liste de ses devoirs, le
 * sujet, le rendu). Les deux droits de lecture se cumulent pour lire un devoir, le service tranchant
 * ensuite (404 hors de ses devoirs).
 */
const router = express.Router();
router.use(authenticateToken);

/** Un devoir se lit par l'enseignant qui le donne **ou** par l'élève visé : l'un des deux droits suffit. */
const unDesDroits = (...droits) => (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Authentification requise", error: "Vous devez être connecté pour accéder à cette ressource" });
    if (!droits.some((droit) => aDroit(req.user, droit))) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    return next();
};

// Déclarée avant la garde : la liste des quiz de l'enseignant sert aussi à lancer une partie en
// direct (POST /api/quiz/parties), qui reste ouverte quand les devoirs sont fermés
router.get("/quiz-disponibles", exigerDroit("devoirs.lire"), planification(async (req, res) => {
    res.json({ data: await quizDisponibles(req.user) });
}));

// Devoirs fichier (COU-02) : leur interrupteur à eux. Un POST sans type « fichier » continue vers le quiz.
router.use(devoirFichierRoutes);

router.use(exigerDevoirsActifs);

router.get("/", unDesDroits("devoirs.lire", "devoirs.rendre"), planification(async (req, res) => {
    res.json({ data: await devoirsDe(req.user) });
}));

router.post("/", exigerDroit("devoirs.ecrire"), planification(async (req, res) => {
    res.status(201).json(await creerDevoir(req.user, req.body ?? {}));
}));

router.get("/:id", unDesDroits("devoirs.lire", "devoirs.rendre"), planification(async (req, res) => {
    res.json(await sujetDuDevoir(req.user, req.params.id));
}));

router.post("/:id/rendu", exigerDroit("devoirs.rendre"), planification(async (req, res) => {
    res.status(201).json(await rendreDevoir(req.user, req.params.id, req.body?.reponses));
}));

router.get("/:id/resultats", exigerDroit("devoirs.lire"), planification(async (req, res) => {
    res.json(await resultatsDuDevoir(req.user, req.params.id));
}));

router.delete("/:id", exigerDroit("devoirs.ecrire"), planification(async (req, res) => {
    res.json(await supprimerDevoir(req.user, req.params.id));
}));

export default router;
