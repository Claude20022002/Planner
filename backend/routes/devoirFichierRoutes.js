// Rôle : routes des devoirs fichier (/api/devoirs) : créer, lister, déposer, lire et noter les énoncés et les copies.
import express from "express";
import { NATURE_AUTRE, NATURES, typesDeNature } from "../../shared/devoirs/natures.js";
import { lireDepot } from "../utils/depotFichier.js";
import { DELAIS_DEPOT, placesRendus } from "../utils/placesDepot.js";
import { createRateLimiter, cleCompteOuAdresse } from "../middleware/rateLimiterMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { exigerDevoirsFichierActifs } from "../services/devoirs/fichierActif.js";
import { TAILLE_MAX_DEVOIR, TYPES_FICHIER_DEVOIR, refusCopie } from "../services/devoirs/fichiers.js";
import { listerDevoirsFichier } from "../services/devoirs/listeFichier.js";
import { accorderDelai, modifierEcheance } from "../services/devoirs/echeances.js";
import { modifierNature } from "../services/devoirs/nature.js";
import { derniersPoints, modifierPoints } from "../services/devoirs/pointsAVerifierDevoir.js";
import { autoriserCopie, autoriserEnonce, creerDevoirFichier, deposerCopie, deposerEnonce, detailDevoirFichier, lireCopie, lireEnonce } from "../services/devoirs/rendusFichier.js";
import { noterCopie, validerCopies } from "../services/devoirs/validerCopies.js";

/**
 * Routes des devoirs fichier (COU-02, lot a), montées avant la garde des quiz.
 * Tout est derrière DEVOIRS_FICHIER_ACTIFS, éteint par défaut. Le POST sans type « fichier »
 * laisse passer la route quiz.
 *  - POST /                     { type:"fichier", titre, consignes?, id_cours, id_groupe?, date_limite, regle_retard?, date_fermeture?, points_a_verifier?, nature? }
 *  - GET  /fichiers             liste (enseignant : les siens ; étudiant : sa classe, son rendu)
 *  - GET  /:id/fichier          détail
 *  - PUT  /:id/enonce           corps brut, ?nom=
 *  - GET  /:id/enonce           lien signé
 *  - PUT  /:id/copie            copie de l'étudiant
 *  - GET  /:id/copie            sa copie
 *  - GET  /:id/copies/:idUser   copie d'un étudiant (enseignant)
 *  - PUT  /:id/copies/:idUser/note   { note, commentaire? }, fichier facultatif ; note nulle : validée sans note (COU-18)
 *  - POST /:id/copies/valider   { etudiants: [id, …] } : valider sans note leurs copies pas encore traitées (COU-18)
 *  - PUT  /:id/echeance         { date_limite?, regle_retard?, date_fermeture? } : plus de temps pour la classe
 *  - PUT  /:id/delais/:idUser   { jusqu_au } : plus de temps pour un étudiant
 *  - GET  /points-a-verifier      ?id_cours=&id_groupe= : points de son dernier devoir dans cette classe, pour préremplir (COU-17)
 *  - PUT  /:id/points-a-verifier  { points_a_verifier } : corriger ou retirer un point, jamais en ajouter (COU-17)
 *  - PUT  /:id/nature             { nature: "autre" } : accepter tous les formats après la publication (COU-19)
 */

const router = express.Router();
const garde = exigerDevoirsFichierActifs;

const idDe = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

const lecture = { tailleMax: TAILLE_MAX_DEVOIR, libelle: "fichier de devoir de 20 Mo au plus", delaiLecture: DELAIS_DEPOT };
const lireEnonceEnvoye = lireDepot({ ...lecture, types: TYPES_FICHIER_DEVOIR });
// Un lecteur par nature de travail : un format refusé l'est avant de lire le corps (COU-19)
const LECTEURS_COPIE = Object.fromEntries(NATURES.map((n) => [n, lireDepot({ ...lecture, types: typesDeNature(n), messageTypeRefuse: refusCopie(n) })]));
const lireCopieEnvoyee = (req, res, next) => (LECTEURS_COPIE[req.depotAutorise.devoir.nature] ?? LECTEURS_COPIE[NATURE_AUTRE])(req, res, next);
// Même limite que la Bibliothèque : 30 dépôts par heure et par compte
const limiteDepots = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 30,
    keyGenerator: cleCompteOuAdresse,
    message: "Limite de 30 dépôts par heure atteinte : réessayez plus tard.",
});

/**
 * Un dépôt, dans l'ordre : la portée (404 hors de la classe), la limite de débit, une place, puis
 * seulement la lecture du corps. Le service revérifie tout au moment d'écrire.
 */
const depot = (autoriser, lireCorps, route) => [
    planification(async (req, _res, next) => {
        req.depotAutorise = await autoriser(req.user, idDe(req));
        next();
    }),
    limiteDepots,
    placesRendus.prendre,
    lireCorps,
    planification(placesRendus.traiter(route)),
];

// Une réponse peut porter un lien signé, valable cinq minutes : aucun cache ne la garde
router.use(function sansCacheDevoirs(_req, res, next) {
    res.set("Cache-Control", "private, no-store");
    next();
});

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

router.put("/:id/enonce", garde, ...depot(autoriserEnonce, lireEnonceEnvoye, async (req, res) => {
    res.json(await deposerEnonce(req.user, idDe(req), fichierDe(req)));
}));

router.get("/:id/enonce", garde, planification(async (req, res) => {
    res.json(await lireEnonce(req.user, idDe(req)));
}));

router.put("/:id/copie", garde, ...depot(autoriserCopie, lireCopieEnvoyee, async (req, res) => {
    res.json(await deposerCopie(req.user, idDe(req), fichierDe(req), { attenteMs: req.placeDepot.attenteMs }));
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

router.post("/:id/copies/valider", garde, planification(async (req, res) => {
    res.json(await validerCopies(req.user, idDe(req), req.body));
}));

router.put("/:id/echeance", exigerDroit("devoirs.ecrire"), garde, planification(async (req, res) => {
    res.json(await modifierEcheance(req.user, idDe(req), req.body ?? {}));
}));

router.put("/:id/delais/:idUser", exigerDroit("devoirs.ecrire"), garde, planification(async (req, res) => {
    res.json(await accorderDelai(req.user, idDe(req), req.params.idUser, req.body ?? {}));
}));

router.get("/points-a-verifier", exigerDroit("devoirs.ecrire"), garde, planification(async (req, res) => {
    res.json(await derniersPoints(req.user, req.query));
}));

router.put("/:id/points-a-verifier", exigerDroit("devoirs.ecrire"), garde, planification(async (req, res) => {
    res.json(await modifierPoints(req.user, req.params.id, req.body));
}));

router.put("/:id/nature", exigerDroit("devoirs.ecrire"), garde, planification(async (req, res) => {
    res.json(await modifierNature(req.user, req.params.id, req.body));
}));

export default router;
