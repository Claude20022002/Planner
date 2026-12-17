// Rôle : routes de l'appel hors ligne (/api/presences/seances/:id/hors-ligne) : préparer, déverrouiller et envoyer les données hors ligne.
/** API MOB-08. Les écritures suivent l'authentification et la protection CSRF communes. */
import express from "express";
import { contexteCourant } from "../contexte/etablissement.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { ErreurMetier } from "../services/planning/enseignements.js";
import { deverrouillerHorsLigne, preparerHorsLigne, synchroniserHorsLigne } from "../services/presences/horsLigne.js";
import { horsLigneDisponible } from "../services/presences/repereHorsLigne.js";

const router = express.Router({ mergeParams: true });
const contexte = (req) => {
    if (req.body?.compte !== undefined && String(req.user.id_user) !== req.body.compte) {
        throw new ErreurMetier("Rouvrez votre session dans Planner.", 401);
    }
    return { user: req.user, sessionId: req.auth.sessionId, id: req.params.id, hote: req.hostname.toLowerCase(), appareil: req.body?.appareil };
};

const protegerErreur = (traiter) => planification(async (req, res) => {
    try {
        await traiter(req, res);
    } catch (erreur) {
        if (erreur instanceof ErreurMetier) throw erreur;
        // Une erreur SQL peut comprendre des choix ou des heures dans la requête fautive.
        const code = erreur?.original?.code;
        throw new Error(`Échec du traitement de l’appel hors ligne${/^[A-Z_]+$/.test(code ?? "") ? ` (${code})` : ""}.`);
    }
});

router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

router.get("/disponible", (req, res) => res.json({ disponible: req.user.role === "enseignant" && horsLigneDisponible() }));

router.use(createRateLimiter({ keyGenerator: (req) => `${contexteCourant().nom}:${req.user.id_user}` }));
router.post("/preparer", protegerErreur(async (req, res) => res.json(await preparerHorsLigne(contexte(req)))));
router.post("/deverrouiller", protegerErreur(async (req, res) => res.json(await deverrouillerHorsLigne(contexte(req), req.body?.repere))));
router.post("/envoyer", protegerErreur(async (req, res) => {
    const { etat, ...resultat } = await synchroniserHorsLigne(contexte(req), req.body);
    res.status(etat).json(resultat);
}));

export default router;
