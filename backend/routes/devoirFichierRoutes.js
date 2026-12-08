import express from "express";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { exigerDevoirsFichierActifs } from "../services/devoirs/fichierActif.js";
import { TAILLE_MAX_DEVOIR } from "../services/devoirs/fichiers.js";
import { listerDevoirsFichier } from "../services/devoirs/listeFichier.js";
import { creerDevoirFichier, deposerCopie, deposerEnonce, detailDevoirFichier, lireCopie, lireEnonce, noterCopie } from "../services/devoirs/rendusFichier.js";

/**
 * Routes des devoirs fichier (COU-02, lot a), montées avant la garde des quiz.
 * Tout est derrière DEVOIRS_FICHIER_ACTIFS, éteint par défaut. Le POST sans type « fichier »
 * laisse passer la route quiz.
 *  - POST /                     { type:"fichier", titre, consignes?, id_cours, id_groupe?, date_limite }
 *  - GET  /fichiers             liste (enseignant : les siens ; étudiant : sa classe, son rendu)
 *  - GET  /:id/fichier          détail
 *  - PUT  /:id/enonce           corps brut, ?nom=
 *  - GET  /:id/enonce           lien signé
 *  - PUT  /:id/copie            copie de l'étudiant
 *  - GET  /:id/copie            sa copie
 *  - GET  /:id/copies/:idUser   copie d'un étudiant (enseignant)
 *  - PUT  /:id/copies/:idUser/note   { note, commentaire? }, fichier facultatif
 */

const router = express.Router();
const garde = exigerDevoirsFichierActifs;

const idDe = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

const corpsBrut = express.raw({ type: () => true, limit: TAILLE_MAX_DEVOIR + 1024 });
const lireCorps = (req, res, next) =>
    corpsBrut(req, res, (err) => (err ? res.status(err.status === 413 ? 413 : 400).json({ message: err.status === 413 ? "Fichier trop volumineux : 20 Mo au plus" : "Fichier illisible" }) : next()));

const fichierDe = (req) => ({ contenu: Buffer.isBuffer(req.body) ? req.body : null, type: req.get("Content-Type"), nom: req.query.nom });

router.get("/fichiers", garde, planification(async (req, res) => {
    res.json({ data: await listerDevoirsFichier(req.user) });
}));

router.post("/", (req, res, next) => {
    if ((req.body ?? {}).type !== "fichier") return next();
    return exigerDroit("devoirs.ecrire")(req, res, () => garde(req, res, () => planification(async (req2, res2) => {
        res2.status(201).json(await creerDevoirFichier(req2.user, req2.body ?? {}));
    })(req, res, next)));
});

router.get("/:id/fichier", garde, planification(async (req, res) => {
    res.json(await detailDevoirFichier(req.user, idDe(req)));
}));

router.put("/:id/enonce", garde, lireCorps, planification(async (req, res) => {
    res.json(await deposerEnonce(req.user, idDe(req), fichierDe(req)));
}));

router.get("/:id/enonce", garde, planification(async (req, res) => {
    res.json(await lireEnonce(req.user, idDe(req)));
}));

router.put("/:id/copie", garde, lireCorps, planification(async (req, res) => {
    res.json(await deposerCopie(req.user, idDe(req), fichierDe(req)));
}));

router.get("/:id/copie", garde, planification(async (req, res) => {
    res.json(await lireCopie(req.user, idDe(req)));
}));

router.get("/:id/copies/:idUser", garde, planification(async (req, res) => {
    res.json(await lireCopie(req.user, idDe(req), req.params.idUser));
}));

router.put("/:id/copies/:idUser/note", garde, planification(async (req, res) => {
    res.json(await noterCopie(req.user, idDe(req), req.params.idUser, req.body ?? {}));
}));

export default router;
