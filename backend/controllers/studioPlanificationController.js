// Rôle : routes de lecture et d'application du studio de planification (EDT-09).
import { Enseignant, Groupe, Salle } from "../models/index.js";
import { jeuCompletDeLaSemaine } from "../services/planning/studio/jeuComplet.js";
import { libellesDeLaSemaine, libellesDeLEcole } from "../services/planning/studio/libelles.js";
import { DROIT_LECTURE } from "../services/planning/studio/porteeVue.js";
import { JOURS_MAX_INDICATEURS, lireIndicateursStudio, periodeTropLongue } from "../services/planning/studio/indicateurs.js";
import { appliquerLot, dateValide as dateDePeriodeValide, LIMITE_OCTETS_LOT, lotTropGrand, validerCartes } from "../services/planning/studio/lots.js";

const VUES = { groupe: Groupe, enseignant: Enseignant, salle: Salle };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Une date impossible (2035-13-45) donne une date invalide : refusée ici, sans lever d'erreur (400, pas 500)
const dateValide = (texte) => {
    if (!DATE.test(texte)) return false;
    const date = new Date(`${texte}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === texte;
};

/**
 * Valide `vue`, `id` et `semaine` (une date de la semaine voulue) et les pose sur `req.vueStudio` :
 * 400 si l'un manque ou ne va pas. La vue `ecole` (P1-0, tableau du jour) n'a pas d'identifiant.
 * À placer avant la portée, qui les lit.
 */
export const validerVueSemaine = (req, res, next) => {
    const { vue, id, semaine } = req.query;
    // Un paramètre répété arrive en tableau (?vue[]=groupe) : seuls des textes sont admis, sinon la vue serait mal lue
    const ecole = vue === "ecole";
    const identifiant = ecole || typeof id !== "string" ? null : Number(id);
    const vueValide = typeof vue === "string" && (ecole
        ? id === undefined
        : Object.hasOwn(VUES, vue) && Number.isInteger(identifiant) && identifiant > 0);
    if (!vueValide || typeof semaine !== "string" || !dateValide(semaine)) {
        return res.status(400).json({
            message: "Paramètres invalides",
            error: "Indiquez la vue (groupe, enseignant ou salle) et son identifiant, ou la vue ecole seule, et une date de la semaine (AAAA-MM-JJ).",
            code: "VUE_INVALIDE",
        });
    }
    req.vueStudio = { type: vue, id: identifiant, semaine };
    return next();
};

/**
 * GET /api/studio-planification/semaine : le jeu complet de la semaine, la vue et ses libellés ; 404 si l'entité
 * n'existe pas. Vue `ecole` : les libellés de toute l'école dans la portée du lecteur (`req.lecteurStudio`). Sans ce
 * lecteur, que pose la garde du studio, refus : aucun repli sur le compte entier, qui porte des rôles que le studio écarte.
 */
export const lireSemaine = async (req, res) => {
    const { type, id, semaine } = req.vueStudio;
    if (type === "ecole") {
        if (!req.lecteurStudio) return res.status(403).json({ message: "Accès refusé", error: "Accès refusé" });
        const jeu = await jeuCompletDeLaSemaine(semaine);
        const libelles = await libellesDeLEcole(jeu, req.lecteurStudio, { droit: DROIT_LECTURE });
        return res.json({ vue: { type, id: null }, jeu, libelles });
    }
    if (!(await VUES[type].findByPk(id, { attributes: [VUES[type].primaryKeyAttribute] }))) {
        // Même réponse que `exigerPortee` hors portée : la route ne dit pas si l'entité existe
        return res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });
    }
    const jeu = await jeuCompletDeLaSemaine(semaine);
    const libelles = await libellesDeLaSemaine(jeu, { type, id });
    return res.json({ vue: { type, id }, jeu, libelles });
};

export const appliquerLotStudio = async (req, res) => {
    try {
        if (Number(req.get("Content-Length")) > LIMITE_OCTETS_LOT || Buffer.byteLength(JSON.stringify(req.body ?? null)) > LIMITE_OCTETS_LOT) {
            throw lotTropGrand();
        }
        return res.json(await appliquerLot(validerCartes(req.body), req.user));
    } catch (erreur) {
        if (!erreur.details) throw erreur;
        if (erreur.status === 403) {
            return res.status(403).json({ message: erreur.message, error: "Votre rôle ne permet pas cette action", code: erreur.code });
        }
        if (erreur.status === 404) {
            return res.status(404).json({ message: erreur.message, error: erreur.message, code: erreur.code });
        }
        return res.status(erreur.status).json({ code: erreur.code, ...erreur.details });
    }
};

export const lireIndicateurs = async (req, res) => {
    const { debut, fin, portee } = req.query;
    const vue = typeof portee === "string" && /^(groupe|enseignant|salle):([1-9]\d*)$/.exec(portee);
    const id = vue ? Number(vue[2]) : 0;
    if (!vue || id > 2147483647 || !dateDePeriodeValide(debut) || !dateDePeriodeValide(fin) || debut > fin) {
        return res.status(400).json({
            message: "Paramètres invalides",
            error: "Indiquez la vue, son identifiant et les dates de la période (AAAA-MM-JJ).",
            code: "VUE_INVALIDE",
        });
    }
    if (periodeTropLongue({ debut, fin })) {
        return res.status(400).json({
            message: "Paramètres invalides",
            error: `La période ne peut pas dépasser ${JOURS_MAX_INDICATEURS} jours.`,
            code: "PERIODE_TROP_LONGUE",
        });
    }
    const resultat = await lireIndicateursStudio(req.lecteurStudio, { type: vue[1], id }, { debut, fin });
    if (!resultat) return res.status(404).json({ message: "Ressource introuvable", error: "Ressource introuvable" });
    return res.json(resultat);
};
