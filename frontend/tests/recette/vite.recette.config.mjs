/**
 * Configuration du site pour la recette QUA-13 : celle du projet (vite.config.js), plus le vrai
 * dossier des dépendances dans la liste des fichiers servis. Quand node_modules est un lien vers
 * un autre dossier (jonction de travail), Vite refuserait sinon les polices du site (403), et ces
 * refus passeraient pour des erreurs réseau de l'application dans le rapport.
 */
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";
import base from "../../vite.config.js";

const front = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dependances = realpathSync(path.join(front, "node_modules"));

export default mergeConfig(base, { server: { fs: { allow: [dependances] } } });
