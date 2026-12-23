/**
 * Configuration du site pour la recette QUA-13 : celle du projet (vite.config.js), plus deux
 * réglages d'infrastructure. Le vrai dossier des dépendances entre dans la liste des fichiers servis :
 * quand node_modules est un lien vers un autre dossier (jonction de travail), Vite refuserait sinon
 * les polices du site (403), et ces refus passeraient pour des erreurs réseau de l'application. Le
 * cache des dépendances pré-assemblées est propre à ce dossier de travail (test-results/, ignoré par
 * git) : la recette n'écrit rien dans un node_modules partagé.
 */
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";
import base from "../../vite.config.js";

const front = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dependances = realpathSync(path.join(front, "node_modules"));

export default mergeConfig(base, { cacheDir: path.join(front, "test-results/vite-recette"), server: { fs: { allow: [dependances] } } });
