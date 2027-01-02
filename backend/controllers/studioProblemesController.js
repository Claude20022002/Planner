// Rôle : route de lecture des problèmes du studio de planification (« À signaler », EDT-09 P2).
import { problemesDuStudio } from "../services/planification/problemes/index.js";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Une date impossible (2035-13-45) donne NaN : elle est refusée avant toISOString, qui lèverait
const dateValide = (texte) => {
    if (typeof texte !== "string" || !DATE.test(texte)) return false;
    const temps = Date.parse(`${texte}T12:00:00Z`);
    return !Number.isNaN(temps) && new Date(temps).toISOString().slice(0, 10) === texte;
};

/**
 * GET /api/studio-planification/problemes?semaine=AAAA-MM-JJ : les problèmes de la semaine et des
 * périodes qui la touchent, dans la portée du lecteur. Aucune entité dans l'adresse : pas de 404,
 * la portée filtre le résultat. 400 si la date manque ou ne va pas.
 */
export const lireProblemes = async (req, res) => {
    const { semaine } = req.query;
    if (!dateValide(semaine)) {
        return res.status(400).json({
            message: "Paramètres invalides",
            error: "Indiquez une date de la semaine (AAAA-MM-JJ).",
            code: "VUE_INVALIDE",
        });
    }
    return res.json(await problemesDuStudio(req.lecteurStudio, semaine));
};
