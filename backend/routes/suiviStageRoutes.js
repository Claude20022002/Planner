// Rôle : routes du suivi de stage (/api/conventions-stage/:id) : suivre les présences et jalons, choisir le référent et gérer le lien du tuteur.
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimiterMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import {
    choisirReferent,
    declarerPresence,
    declarerPublique,
    retirerPresence,
    revoquerLienSuivi,
    suiviPublique,
    suiviStage,
    tirerLienSuivi,
    validerJalon,
} from "../services/stages/suivi.js";

/**
 * Suivi d'un stage (STA-02, lot 2) : présence en entreprise et jalons.
 *  - GET    /api/conventions-stage/:id/suivi                   la convention, ses demi-journées, ses jalons, son taux
 *  - POST   /api/conventions-stage/:id/presences                déclare une demi-journée ; la seconde corrige la première
 *  - DELETE /api/conventions-stage/:id/presences/:idPresence    retire une déclaration fausse
 *  - POST   /api/conventions-stage/:id/jalons/:type             valide démarrage, mi_parcours ou bilan
 *  - POST   /api/conventions-stage/:id/referent                 pose ou corrige le référent enseignant (administration)
 *  - POST   /api/conventions-stage/:id/lien-suivi               tire ou renouvelle le lien du tuteur
 *  - DELETE /api/conventions-stage/:id/lien-suivi               révoque le lien
 *
 * Ces routes vivent à côté de celles du lot 1, montées sur le même préfixe : leurs chemins ont deux
 * segments après l'identifiant, aucun ne recouvre `/:id`.
 */
const router = express.Router();

router.use(authenticateToken);

/** Un identifiant entier positif, ou -1 : le service répondra 404 sans interroger la base pour rien. */
const entier = (valeur) => {
    const id = Number(valeur);
    return Number.isInteger(id) && id > 0 ? id : -1;
};

router.get("/:id/suivi", planification(async (req, res) => {
    res.json(await suiviStage(req.user, entier(req.params.id)));
}));

router.post("/:id/presences", planification(async (req, res) => {
    res.status(201).json(await declarerPresence(req.user, entier(req.params.id), req.body ?? {}));
}));

router.delete("/:id/presences/:idPresence", planification(async (req, res) => {
    res.json(await retirerPresence(req.user, entier(req.params.id), entier(req.params.idPresence)));
}));

router.post("/:id/jalons/:type", planification(async (req, res) => {
    res.json(await validerJalon(req.user, entier(req.params.id), req.params.type, req.body ?? {}));
}));

router.post("/:id/referent", planification(async (req, res) => {
    res.json(await choisirReferent(req.user, entier(req.params.id), req.body?.referent_id_user));
}));

router.post("/:id/lien-suivi", planification(async (req, res) => {
    res.json(await tirerLienSuivi(req.user, entier(req.params.id)));
}));

router.delete("/:id/lien-suivi", planification(async (req, res) => {
    res.json(await revoquerLienSuivi(req.user, entier(req.params.id)));
}));

export default router;

/**
 * Page publique du tuteur : sans compte, donc montée avant CSRF et avant les gardes de session
 * (app.js), comme la fiche partagée d'une offre. Le jeton fait 128 bits et ne vaut que pour une
 * convention ; il n'y a aucun cookie à protéger, et la lecture seule comme l'écriture passent par lui.
 * Un lien de partage ne s'indexe pas et ne se balaie pas indéfiniment.
 */
export const suiviStagePubliques = express.Router();

const limiteurSuivi = createRateLimiter({
    nom: "suivi-stage-partage",
    persistant: true,
    windowMs: 15 * 60 * 1000,
    max: 120,
    message: "Trop de consultations de ce lien de suivi, veuillez réessayer dans quelques minutes.",
});

const sansCache = (req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex");
    next();
};

suiviStagePubliques.get("/:jeton", limiteurSuivi, sansCache, planification(async (req, res) => {
    res.json(await suiviPublique(req.params.jeton));
}));

suiviStagePubliques.put("/:jeton/presences", limiteurSuivi, sansCache, planification(async (req, res) => {
    res.status(201).json(await declarerPublique(req.params.jeton, req.body ?? {}));
}));
