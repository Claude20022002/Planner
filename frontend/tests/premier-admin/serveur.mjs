/**
 * Serveur du parcours du premier administrateur (EXP-06), lancé par
 * playwright.premier-admin.config.cjs. Les parcours de démonstration partagent une base où des
 * administrateurs existent déjà ; ici, la base est **neuve** : migrée, sans aucun compte. La double
 * authentification des administrateurs est obligatoire, comme en production.
 *
 * Variables (facultatives) : PREMIER_ADMIN_PORT_API (5002), PREMIER_ADMIN_PORT_SITE (5175),
 * PREMIER_ADMIN_DB (hestim_b_premier_admin_test ; doit finir par _test), DB_HOST, DB_PORT, DB_USER,
 * DB_PASSWORD (voir backend/tests/integration/setupEnv.js).
 */
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import environnement from "./environnement.cjs";

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, "../../..");

Object.assign(process.env, environnement.environnementBase());
await import(pathToFileURL(path.join(racine, "backend/tests/integration/setupEnv.js")).href);

// La base doit exister avant que le serveur s'y connecte
const mysql = (await import(pathToFileURL(path.join(racine, "backend/node_modules/mysql2/promise.js")).href)).default;
const connexion = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD });
await connexion.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4`);
await connexion.end();

// Base neuve : toutes les tables retirées puis les migrations rejouées, sans campus ni compte
const { resetDatabase } = await import(pathToFileURL(path.join(racine, "backend/tests/integration/helpers/testApp.js")).href);
await resetDatabase({ neuve: true });

await import(pathToFileURL(path.join(racine, "backend/server.js")).href);
