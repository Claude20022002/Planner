// API privée des projets de filière, y compris le dépôt brut après contrôle de la portée.
import { Router } from "express";
import { lireJsonProjet as lireJson } from "../middleware/lecteursCorps.js";
import { contexteDe } from "../services/journalSecurite.js";
import { deposerFichierProjet, lireFichierProjet, retirerFichierProjet } from "../services/vieScolaire/fichiersProjetsFiliere.js";
import {
    autoriserGestionProjet, consignerProjet, creerProjet, lireDetailProjet, listerProjets, modifierProjet, retirerProjet,
} from "../services/vieScolaire/projetsFiliere.js";
import { estIdentifiant, invalide } from "../services/vieScolaire/reglesProjetsFiliere.js";
import { lireDepot } from "../utils/depotFichier.js";
import { repondreErreur } from "../utils/erreurs.js";
import { planification } from "../utils/erreursPlanning.js";
import { envoyerPieceJointe, REGLES_PIECE_JOINTE } from "../utils/piecesJointesPrivees.js";
import { routesLivrablesProjets } from "./livrablesProjetsFiliereRoutes.js";

export const MONTAGE_PROJETS_FILIERE = "/api/projets-filiere";
export const CHEMIN_PROJETS_FILIERE = /^\/api\/projets-filiere(?:\/|$)/i;
const router = Router();
const FICHIER = "/:id/fichiers/:rang";
const lirePiece = lireDepot({ ...REGLES_PIECE_JOINTE, messageTypeRefuse: `Fichier : ${REGLES_PIECE_JOINTE.libelleTypes} seulement` });

router.param("id", (req, res, next, valeur) => {
    const id = Number(valeur);
    if (!/^\d+$/.test(valeur) || !estIdentifiant(id)) return repondreErreur(res, 404, "Projet ou fichier introuvable");
    req.idProjet = id;
    next();
});

router.param("rang", (req, res, next, valeur) => {
    if (!/^[1-5]$/.test(valeur)) return repondreErreur(res, 400, "Choisissez un rang de 1 à 5.");
    req.rangFichier = Number(valeur);
    next();
});

const routePrivee = (operation) => planification(async (req, res, next) => {
    try {
        await operation(req, res, next);
    } catch (erreur) {
        if ([403, 404].includes(erreur.status)) {
            const details = { statut: erreur.status, methode: req.method };
            if (req.rangFichier != null) details.rang = req.rangFichier;
            await consignerProjet(contexteDe(req), "projet_filiere_acces_refuse", req.user, req.idProjet ?? null, undefined, details);
        }
        throw erreur;
    }
});

const avantCorps = routePrivee(async (req, _res, next) => {
    await autoriserGestionProjet(req.user, req.idProjet);
    next();
});

const parametrePage = (valeur, defaut, max) => {
    if (valeur === undefined) return defaut;
    if (typeof valeur !== "string" || !/^\d+$/.test(valeur) || !estIdentifiant(Number(valeur)) || Number(valeur) > max) {
        throw invalide("La pagination est invalide.");
    }
    return Number(valeur);
};

const parametreCours = (valeur) => {
    if (valeur === undefined) return null;
    if (typeof valeur !== "string" || !/^\d+$/.test(valeur) || !estIdentifiant(Number(valeur))) throw invalide("Le cours demandé est invalide.");
    return Number(valeur);
};

router.get("/", routePrivee(async (req, res) => {
    const page = parametrePage(req.query.page, 1, 2147483647);
    const limite = parametrePage(req.query.limite, 20, 100);
    res.json(await listerProjets(req.user, { page, limite, cours: parametreCours(req.query.cours) }));
}));

router.get("/:id", routePrivee(async (req, res) => {
    res.json(await lireDetailProjet(req.user, req.idProjet));
}));

router.post("/", lireJson, routePrivee(async (req, res) => {
    const projet = await creerProjet(req.user, req.body, contexteDe(req));
    res.status(201).location(`${MONTAGE_PROJETS_FILIERE}/${projet.id_projet}`).json(projet);
}));

router.patch("/:id", avantCorps, lireJson, routePrivee(async (req, res) => {
    res.json(await modifierProjet(req.user, req.idProjet, req.body, contexteDe(req)));
}));

router.delete("/:id", routePrivee(async (req, res) => {
    await retirerProjet(req.user, req.idProjet, contexteDe(req));
    res.status(204).end();
}));

router.get(FICHIER, routePrivee(async (req, res) => {
    envoyerPieceJointe(req, res, await lireFichierProjet(req.user, req.idProjet, req.rangFichier));
}));

router.put(FICHIER, avantCorps, lirePiece, routePrivee(async (req, res) => {
    const depot = { contenu: req.body, type: req.get("Content-Type"), nom: req.query.nom };
    res.json(await deposerFichierProjet(req.user, req.idProjet, req.rangFichier, depot, contexteDe(req)));
}));

router.delete(FICHIER, routePrivee(async (req, res) => {
    await retirerFichierProjet(req.user, req.idProjet, req.rangFichier, contexteDe(req));
    res.status(204).end();
}));

router.use(routesLivrablesProjets(routePrivee, parametrePage));
router.use((_req, res) => repondreErreur(res, 404, "Projet ou fichier introuvable"));

// Une erreur SQL ou de parsing peut embarquer le texte ou les octets reçus.
router.use((erreur, _req, res, next) => {
    if (erreur.status === 413) return repondreErreur(res, 413, "Corps de requête trop volumineux");
    if (erreur.status >= 400 && erreur.status < 500) return repondreErreur(res, erreur.status, "Requête illisible");
    if (erreur.name === "SequelizeForeignKeyConstraintError") return repondreErreur(res, 400, "Le référentiel du projet a changé.");
    if (res.headersSent) return next(new Error("Envoi du fichier du projet interrompu"));
    return next(new Error("Requête des projets de filière indisponible"));
});

export default router;
