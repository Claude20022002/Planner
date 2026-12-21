// Rôle : routes des liens de la bibliothèque (/api/bibliotheque/liens) : lire les liens et gérer ceux de l'école avec droit dédié.
// Routes de consultation et de gestion des liens de l'école.
import express from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { exigerDroit } from "../middleware/habilitationMiddleware.js";
import { creerLien, listerLiens, modifierLien } from "../services/bibliotheque/liens.js";
import { exigerBibliotheque } from "../services/etablissement/fonctionnalites.js";
import { contexteDe, journaliser } from "../services/journalSecurite.js";
import { planification } from "../utils/erreursPlanning.js";

const router = express.Router();
const droitGestion = exigerDroit("bibliotheque.liens.ecrire");

const sansCache = (_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
};

const active = asyncHandler(async (_req, _res, next) => {
    await exigerBibliotheque();
    next();
});

const journal = (req, action, statut, uid) => journaliser(contexteDe(req), {
    evenement: "lien_bibliotheque",
    id_user: req.user.id_user,
    details: { action, statut, ...(uid ? { uid } : {}) },
});

const garderGestion = (action) => (req, res, next) => {
    res.once("finish", () => {
        if (res.statusCode >= 400) void journal(req, action, res.statusCode);
    });
    return droitGestion(req, res, next);
};

const gestion = (action) => [sansCache, authenticateToken, garderGestion(action), active];

router.get("/liens", sansCache, authenticateToken, active, planification(async (req, res) => {
    res.json(await listerLiens(req.user, req.query));
}));

router.get("/gestion/liens", ...gestion("lire"), planification(async (req, res) => {
    res.json(await listerLiens(req.user, req.query, true));
}));

router.post("/gestion/liens", ...gestion("creer"), planification(async (req, res) => {
    const lien = await creerLien(req.body);
    await journal(req, "creer", 201, lien.uid);
    res.status(201).json(lien);
}));

router.patch("/gestion/liens/:uid", ...gestion("modifier"), planification(async (req, res) => {
    const lien = await modifierLien(req.params.uid, req.body);
    await journal(req, "modifier", 200, lien.uid);
    res.json(lien);
}));

export default router;
