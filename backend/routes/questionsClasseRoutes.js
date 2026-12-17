// Rôle : routes des questions de classe (/api/questions-classe) : lire, publier, répondre, signaler et modérer les fils de discussion.
/** Entrées HTTP authentifiées de COU-04, avec les protections de session et CSRF de l'API. */
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { planification } from "../utils/erreursPlanning.js";
import { classeQuestions } from "../services/cours/questions/droits.js";
import { lireFil, listerFils, retrouverDemande } from "../services/cours/questions/lecture.js";
import { publierQuestion, publierReponse, retirerQuestion, retirerReponse, signaler } from "../services/cours/questions/ecriture.js";
import { lireSignalement, listerSignalements, moderer } from "../services/cours/questions/moderation.js";

export const CHEMIN_QUESTIONS_CLASSE = "/api/questions-classe";
export const sansCacheQuestions = (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
};

// Les erreurs de lecture du corps ou du moteur SQL peuvent contenir le texte soumis.
export const erreurPriveeQuestions = (err, _req, res, next) => {
    if (res.headersSent) return next(new Error("COU-04 : réponse interrompue"));
    const statut = [400, 403, 404, 413, 415].includes(err.status) ? err.status : 500;
    if (statut === 500) console.error("COU-04 : échec d'une requête");
    return res.status(statut).json({ message: statut === 500 ? "Erreur serveur" : "Requête non traitée" });
};

const router = express.Router();
const classe = "/classes/:idCours/:idGroupe";
const fil = `${classe}/fils/:idQuestion`;
const signalement = `${fil}/signalements/:idSignalement`;
const route = (methode, chemin, action) => router[methode](chemin, authenticateToken, planification(action));
const publier = (service) => async (req, res) => {
    const { recu, cree } = await service(req.user, req.params, req.body);
    res.status(cree ? 201 : 200).json(recu);
};
const retirer = (service) => async (req, res) => {
    await service(req.user, req.params);
    res.status(204).end();
};
const recu = async (req, res) => res.json(await retrouverDemande(req.user, req.params, req.get("X-Reference-Demande")));

route("get", classe, async (req, res) => {
    const { compte } = await classeQuestions(req.user, req.params);
    res.json({ peut_publier: true, peut_repondre: compte.role === "enseignant" });
});
route("get", `${classe}/fils`, async (req, res) => res.json(await listerFils(req.user, req.params, req.query)));
route("post", `${classe}/fils`, publier(publierQuestion));
route("get", `${classe}/demande`, recu);
route("get", fil, async (req, res) => res.json(await lireFil(req.user, req.params)));
route("delete", fil, retirer(retirerQuestion));
route("post", `${fil}/reponse`, publier(publierReponse));
route("delete", `${fil}/reponse`, retirer(retirerReponse));
route("get", `${fil}/demande`, recu);
route("post", `${fil}/signalements`, async (req, res) => res.status(200).json(await signaler(req.user, req.params, req.body)));
route("get", "/moderation", async (req, res) => res.json(await listerSignalements(req.user, req.query)));
route("get", signalement, async (req, res) => res.json(await lireSignalement(req.user, req.params)));
route("patch", signalement, async (req, res) => res.json(await moderer(req.user, req.params, req.body)));

export default router;
