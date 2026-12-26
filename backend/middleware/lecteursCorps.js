// Rôle : lecteurs des corps JSON et formulaires du serveur, chacun avec sa limite de taille (QUA-19, limite des corps JSON).
// Un corps trop grand lève l'erreur 413 du lecteur, rendue en français par errorHandler.js.
import express from "express";
import { LIMITE_FORMULAIRE, LIMITE_IMPORT, LIMITE_JSON, LIMITE_PROJET } from "./limitesCorps.js";

/** Les cinq routes d'import en masse (avenant A2), en POST seulement. */
export const CHEMIN_IMPORT = /^\/api\/(?:enseignants|etudiants|salles|users|studio-quiz)\/import\/?$/i;

const lireImport = express.json({ limit: LIMITE_IMPORT });
const lireGeneral = express.Router().use(
    express.json({ limit: LIMITE_JSON }),
    express.urlencoded({ extended: true, limit: LIMITE_FORMULAIRE }),
);

/** Lecteur de app.js : 10 Mo pour un import, sinon 1 Mo en JSON et 100 Ko en formulaire. */
export const lireCorpsStructure = (req, res, next) =>
    (req.method === "POST" && CHEMIN_IMPORT.test(req.path) ? lireImport(req, res, next) : lireGeneral(req, res, next));

/** Lecteur des projets de filière, appelé par leur routeur après authentification (avenant A3). */
export const lireJsonProjet = express.json({ limit: LIMITE_PROJET });
