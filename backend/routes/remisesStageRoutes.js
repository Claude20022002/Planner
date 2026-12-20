// Routes privées de Mon stage : remises, fichiers et fil, sous /api/conventions-stage/:id.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { TAILLE_MAX_DOCUMENT } from "../services/bibliotheque/fichiers.js";
import { contexteDe } from "../services/journalSecurite.js";
import { ajouterMessage, listerMessages } from "../services/stages/echanges.js";
import {
    attesterRemise, autoriserDepotRemise, deposerRemise, etagRemise, fixerEcheance, lireMonStage, lireOctetsRemise,
} from "../services/stages/remises.js";
import { TYPES_REMISE } from "../services/stages/conservation.js";
import { ErreurMetier } from "../services/planning/enseignements.js";
import { lireDepot } from "../utils/depotFichier.js";
import { repondreErreur } from "../utils/erreurs.js";
import { planification } from "../utils/erreursPlanning.js";
import { normaliserType } from "../utils/fichiers.js";
import { envoyerPieceJointe, preparerPieceJointe } from "../utils/piecesJointesPrivees.js";

const PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
const TYPES = {
    rapport: { types: ["application/pdf"], libelleTypes: "PDF" },
    presentation: { types: [PPTX], libelleTypes: "PPTX" },
};
for (const regles of Object.values(TYPES)) {
    regles.tailleMax = TAILLE_MAX_DOCUMENT;
    regles.libelle = "20 Mio au plus par fichier";
    regles.tailleLisible = "20 Mio";
    regles.delaiLecture = { inactiviteMs: 30_000, totalMs: 600_000, message: "Le dépôt a dépassé le délai.", code: "DEPOT_TROP_LONG" };
}

const router = express.Router();
router.use(authenticateToken);
router.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
});

const entier = (valeur) => {
    const id = Number(valeur);
    return Number.isInteger(id) && id > 0 ? id : -1;
};
const typeRemise = (valeur) => (TYPES_REMISE.includes(valeur) ? valeur : null);
const lireJson = express.json({ limit: "256kb", inflate: false });
const lireCondition = (req) => ({ siMatch: req.get("If-Match"), siAucun: req.get("If-None-Match") });
const pagination = (req) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limite = req.query.limite === undefined ? 20 : Number(req.query.limite);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limite) || limite < 1 || limite > 100) {
        throw new ErreurMetier("La pagination est invalide.", 400);
    }
    return { page, limite };
};

let depotEnCours = false;
const limiterDepotBrut = (req, res, next) => {
    if (Number(req.get("Content-Length")) > TAILLE_MAX_DOCUMENT) return repondreErreur(res, 413, "Fichier : 20 Mio au plus");
    if (depotEnCours) {
        res.set({ "Retry-After": "5", Connection: "close" });
        return repondreErreur(res, 503, "Un dépôt de fichier est en cours. Réessayez.");
    }
    depotEnCours = true;
    req.libererDepot = () => { depotEnCours = false; };
    res.once("close", () => {
        if (!req.depotLu) req.libererDepot();
    });
    next();
};

const lireNom = (req) => {
    try {
        return decodeURIComponent(req.get("X-Nom-Fichier") ?? "");
    } catch {
        throw new ErreurMetier("Le nom du fichier est illisible.", 400);
    }
};

router.get("/:id/mon-stage", planification(async (req, res) => {
    res.json(await lireMonStage(req.user, entier(req.params.id)));
}));

router.patch("/:id/remises/:type/echeance", lireJson, planification(async (req, res) => {
    const type = typeRemise(req.params.type);
    if (!type) return repondreErreur(res, 404, "Convention de stage introuvable");
    res.json(await fixerEcheance(req.user, entier(req.params.id), type, req.body ?? {}, contexteDe(req)));
}));

const avantDepot = planification(async (req, res, next) => {
    const type = typeRemise(req.params.type);
    if (!type) return repondreErreur(res, 404, "Convention de stage introuvable");
    req.typeAttendu = await autoriserDepotRemise(req.user, entier(req.params.id), type, lireCondition(req));
    if (!TYPES[req.typeAttendu].types.includes(normaliserType(req.get("Content-Type")))) {
        throw new ErreurMetier(`Fichier : ${TYPES[req.typeAttendu].libelleTypes} seulement`, 400);
    }
    next();
});

router.put("/:id/remises/:type/fichier", avantDepot, (req, res, next) => limiterDepotBrut(req, res, () =>
    lireDepot(TYPES[req.typeAttendu])(req, res, () => {
        req.depotLu = true;
        next();
    })), planification(async (req, res) => {
    try {
        const fichier = preparerPieceJointe(
            { nom: lireNom(req), type: req.get("Content-Type"), contenu: req.body }, TYPES[req.typeAttendu],
        );
        const rendu = await deposerRemise(req.user, entier(req.params.id), req.params.type, lireCondition(req), fichier, contexteDe(req));
        res.set({ ETag: etagRemise(rendu), "Access-Control-Expose-Headers": "ETag" }).json(rendu);
    } finally {
        req.body = undefined;
        req.libererDepot?.();
    }
}));

router.get("/:id/remises/:type/fichier", planification(async (req, res) => {
    const type = typeRemise(req.params.type);
    if (!type) return repondreErreur(res, 404, "Convention de stage introuvable");
    const fichier = await lireOctetsRemise(req.user, entier(req.params.id), type, contexteDe(req));
    res.set("Access-Control-Expose-Headers", "ETag, Content-Range, Content-Disposition, Accept-Ranges");
    envoyerPieceJointe(req, res, fichier);
}));

router.put("/:id/remises/:type/papier", lireJson, planification(async (req, res) => {
    const type = typeRemise(req.params.type);
    if (!type) return repondreErreur(res, 404, "Convention de stage introuvable");
    const rendu = await attesterRemise(req.user, entier(req.params.id), type, req.body ?? {}, contexteDe(req));
    res.set({ ETag: etagRemise(rendu), "Access-Control-Expose-Headers": "ETag" }).json(rendu);
}));

router.get("/:id/messages", planification(async (req, res) => {
    res.json(await listerMessages(req.user, entier(req.params.id), pagination(req)));
}));

router.post("/:id/messages", lireJson, planification(async (req, res) => {
    res.status(201).json(await ajouterMessage(req.user, entier(req.params.id), req.body ?? {}, contexteDe(req)));
}));

export default router;
