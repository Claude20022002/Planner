// Rôle : lire la semaine du studio de planification (EDT-09 E2) : paramètres, entité de la vue, jeu complet et libellés.
import { Enseignant, Groupe, Salle } from "../models/index.js";
import { jeuCompletDeLaSemaine } from "../services/planning/studio/jeuComplet.js";
import { libellesDeLaSemaine } from "../services/planning/studio/libelles.js";

const VUES = { groupe: Groupe, enseignant: Enseignant, salle: Salle };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const dateValide = (texte) => DATE.test(texte) && new Date(`${texte}T12:00:00Z`).toISOString().slice(0, 10) === texte;

/**
 * Valide `vue`, `id` et `semaine` (une date de la semaine voulue) et les pose sur `req.vueStudio` :
 * 400 si l'un manque ou ne va pas. À placer avant la portée, qui les lit.
 */
export const validerVueSemaine = (req, res, next) => {
    const { vue, id, semaine } = req.query;
    const identifiant = Number(id);
    if (!Object.hasOwn(VUES, vue) || !Number.isInteger(identifiant) || identifiant <= 0 || typeof semaine !== "string" || !dateValide(semaine)) {
        return res.status(400).json({
            message: "Paramètres invalides",
            error: "Indiquez la vue (groupe, enseignant ou salle), son identifiant et une date de la semaine (AAAA-MM-JJ).",
            code: "VUE_INVALIDE",
        });
    }
    req.vueStudio = { type: vue, id: identifiant, semaine };
    return next();
};

/** GET /api/studio-planification/semaine : le jeu complet de la semaine, la vue et ses libellés ; 404 si l'entité n'existe pas. */
export const lireSemaine = async (req, res) => {
    const { type, id, semaine } = req.vueStudio;
    if (!(await VUES[type].findByPk(id, { attributes: [VUES[type].primaryKeyAttribute] }))) {
        // Même réponse que `exigerPortee` hors portée : la route ne dit pas si l'entité existe
        return res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });
    }
    const jeu = await jeuCompletDeLaSemaine(semaine);
    const libelles = await libellesDeLaSemaine(jeu, { type, id });
    return res.json({ vue: { type, id }, jeu, libelles });
};
