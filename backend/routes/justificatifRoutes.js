// Rôle : routes des justificatifs (/api/justificatifs) : déposer, lire, retirer et décider des absences selon les droits.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { cleCompteOuAdresse, createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { contexteDe } from "../services/journalSecurite.js";
import { aDroit } from "../services/habilitations/matrice.js";
import { exigerJustificatifsActifs } from "../services/absences/actif.js";
import { deposer, mesAbsences, mesDepots, retirer } from "../services/absences/depot.js";
import { decider, file, lireFichier } from "../services/absences/decision.js";
import { absencesAuGuichet, chercherEtudiants, deposerAuGuichet } from "../services/absences/guichet.js";
import { enTetesLecture } from "../services/absences/fichier.js";
import { DEPOTS_GUICHET_PAR_HEURE, DEPOTS_PAR_HEURE, TAILLE_MAX_JUSTIFICATIF } from "../services/absences/regles.js";

/**
 * Justificatifs d'absence (VSC-03a, docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md, § 5 ;
 * contrat : docs/api/justificatifs.md). Toutes les routes exigent une connexion, un droit nommé et la
 * fonction ouverte (JUSTIFICATIFS_ACTIFS) ; éteinte, elles répondent 404. Les règles sont dans les services.
 *  - GET    /api/justificatifs/absences?du=&au=   mes absences et leur état (étudiant)
 *  - POST   /api/justificatifs?seances=12,13      dépôt : le fichier en corps brut, sans nom (étudiant)
 *  - GET    /api/justificatifs/mes                mes dépôts (étudiant)
 *  - DELETE /api/justificatifs/:id                retirer un dépôt en attente (étudiant)
 *  - GET    /api/justificatifs/file?statut=       la file de la scolarité, sans les fichiers
 *  - GET    /api/justificatifs/:id/fichier        le fichier, en flux : son étudiant ou la scolarité
 *  - POST   /api/justificatifs/:id/decision       { seances_acceptees: [ids], motif } (scolarité)
 *  - GET    /api/justificatifs/guichet/etudiants?q=        recherche d'un étudiant (scolarité)
 *  - GET    /api/justificatifs/guichet/absences?etudiant=&du=&au=   absences d'un étudiant (scolarité)
 *  - POST   /api/justificatifs/guichet?etudiant=&seances=           dépôt à la place de l'étudiant (scolarité)
 */
const router = express.Router();

router.use(authenticateToken);
router.use(exigerJustificatifsActifs);

const idDe = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

// Corps brut borné avant lecture : au-delà de 5 Mo, 413 sans rien lire de plus
const corpsBrut = express.raw({ type: () => true, limit: TAILLE_MAX_JUSTIFICATIF + 1024 });
const lireCorps = (req, res, next) =>
    corpsBrut(req, res, (err) => (err ? res.status(err.status === 413 ? 413 : 400).json({ message: err.status === 413 ? "Fichier trop volumineux : 5 Mo au plus" : "Fichier illisible" }) : next()));

const limiteDepots = createRateLimiter({
    nom: "justificatifs-depot",
    windowMs: 60 * 60 * 1000,
    max: DEPOTS_PAR_HEURE,
    keyGenerator: cleCompteOuAdresse,
    message: `Vous avez déjà déposé ${DEPOTS_PAR_HEURE} justificatifs cette heure : réessayez plus tard.`,
});

const limiteGuichet = createRateLimiter({
    nom: "justificatifs-guichet",
    windowMs: 60 * 60 * 1000,
    max: DEPOTS_GUICHET_PAR_HEURE,
    keyGenerator: cleCompteOuAdresse,
    message: `Vous avez déjà déposé ${DEPOTS_GUICHET_PAR_HEURE} justificatifs cette heure : réessayez plus tard.`,
});

const deposant = exigerDroit("justificatifs.deposer");
const scolarite = exigerDroit("justificatifs.traiter");

router.get("/absences", deposant, planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json({ data: await mesAbsences(req.user, req.query) });
}));

router.get("/mes", deposant, planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json({ data: await mesDepots(req.user) });
}));

router.post("/", deposant, limiteDepots, lireCorps, planification(async (req, res) => {
    const fichier = { contenu: Buffer.isBuffer(req.body) ? req.body : null, type: req.get("Content-Type") };
    res.status(201).json(await deposer(req.user, { seances: req.query.seances, fichier }, contexteDe(req)));
}));

router.get("/file", scolarite, planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json(await file(req.query.statut || undefined));
}));

// Guichet : déclarées avant « /:id » pour que « guichet » ne soit jamais pris pour un numéro
router.get("/guichet/etudiants", scolarite, planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json({ data: await chercherEtudiants(req.query.q) });
}));

router.get("/guichet/absences", scolarite, planification(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json({ data: await absencesAuGuichet(req.query.etudiant, req.query) });
}));

router.post("/guichet", scolarite, limiteGuichet, lireCorps, planification(async (req, res) => {
    const fichier = { contenu: Buffer.isBuffer(req.body) ? req.body : null, type: req.get("Content-Type") };
    res.status(201).json(await deposerAuGuichet(req.user, { etudiant: req.query.etudiant, seances: req.query.seances, fichier }, contexteDe(req)));
}));

router.delete("/:id", deposant, planification(async (req, res) => {
    res.json(await retirer(req.user, idDe(req), contexteDe(req)));
}));

// L'étudiant lit le sien, la scolarité tous : le service tranche, tout autre compte reçoit 404
router.get("/:id/fichier", planification(async (req, res) => {
    if (!aDroit(req.user, "justificatifs.deposer") && !aDroit(req.user, "justificatifs.traiter")) {
        return res.status(403).json({ message: "Accès refusé", error: "Votre rôle ne permet pas cette action", code: "DROIT_REQUIS" });
    }
    const { depot, flux } = await lireFichier(req.user, idDe(req), contexteDe(req));
    res.set(enTetesLecture(depot));
    flux.on("error", () => res.destroy());
    return flux.pipe(res);
}));

router.post("/:id/decision", scolarite, planification(async (req, res) => {
    res.json(await decider(req.user, idDe(req), req.body ?? {}, contexteDe(req)));
}));

export default router;
