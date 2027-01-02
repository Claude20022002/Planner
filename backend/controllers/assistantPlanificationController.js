// Rôle : routes de l'assistant de planification (IAG-02, étapes 2 et 4) : valider le corps, appeler le tour, rendre les refus.
import { MAX_SEANCES } from "../services/assistantPlanification/contexteSeances.js";
import { lireSemaine } from "../services/assistantPlanification/periode.js";
import { assistantActif, apercu, etat, message } from "../services/assistantPlanification/tour.js";

const invalide = (res, champ, error) => res.status(400).json({ message: "Paramètres invalides", error, code: "DEMANDE_INVALIDE", champ });
const identifiant = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647;

/** Interrupteur du serveur, en attendant celui de l'école (QJE-16) : éteint par défaut. */
export const exigerAssistantActif = (req, res, next) => (assistantActif()
    ? next()
    : res.status(403).json({ message: "Accès refusé", error: "L'assistant de planification n'est pas activé par votre école", code: "ASSISTANT_NON_ACTIVE" }));

/** Lit `demande`, `contexte.seances` et `contexte.semaine` ; rend null après avoir répondu 400. */
const lireCorps = (req, res) => {
    const { demande, contexte = {} } = req.body ?? {};
    if (typeof demande !== "string" || !demande.trim()) return invalide(res, "demande", "Écrivez votre demande."), null;
    if (contexte === null || typeof contexte !== "object" || Array.isArray(contexte)) return invalide(res, "contexte", "Contexte illisible."), null;
    const seances = contexte.seances ?? [];
    if (!Array.isArray(seances) || seances.length > MAX_SEANCES || !seances.every(identifiant) || new Set(seances).size !== seances.length) {
        return invalide(res, "contexte.seances", `Choisissez au plus ${MAX_SEANCES} séances.`), null;
    }
    const semaine = contexte.semaine === undefined ? undefined : lireSemaine(contexte.semaine);
    if (semaine === null) return invalide(res, "contexte.semaine", "La semaine affichée va du lundi au dimanche (AAAA-MM-JJ)."), null;
    return { demande, seances, semaine };
};

const traiter = (calcul) => async (req, res) => {
    try {
        const resultat = await calcul(req, res);
        return res.headersSent ? undefined : res.json(resultat); // un 400 de lireCorps est déjà parti
    } catch (erreur) {
        if (erreur instanceof RangeError) return invalide(res, "demande", erreur.message); // demande vide ou trop longue
        if (erreur.code === "envoi_bloque") return res.status(422).json({ message: erreur.message, code: erreur.code, ...erreur.details });
        if (erreur.code === "hors_portee") return res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });
        throw erreur;
    }
};

/** GET /api/assistant-planification/etat : allumé, configuré, messages restants ; répond même assistant éteint. */
export const etatAssistant = async (req, res) => res.json(await etat(req.user));

/** POST /api/assistant-planification/apercu : le texte exact qui partirait, et son empreinte. */
export const apercuAssistant = traiter(async (req, res) => {
    const corps = lireCorps(req, res);
    return corps && apercu(corps, req.user, req);
});

/** POST /api/assistant-planification/message : envoie l'aperçu relu (même empreinte), rend les propositions. */
export const messageAssistant = traiter(async (req, res) => {
    const corps = lireCorps(req, res);
    if (!corps) return null;
    const { empreinte } = req.body;
    if (typeof empreinte !== "string" || !/^[0-9a-f]{64}$/.test(empreinte)) return invalide(res, "empreinte", "Demandez d'abord l'aperçu."), null;
    return message({ ...corps, empreinte }, req.user, req);
});
