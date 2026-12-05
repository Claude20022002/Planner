/**
 * Services de la recette QUA-13 (plan, § 4.4 et 6) : base MySQL neuve créée pour l'exécution,
 * vrai solveur Timefold en conteneur, serveur de Planner sur cette base (celui du parcours du premier
 * administrateur, tests/premier-admin/serveur.mjs : migrations, aucun compte, double authentification
 * obligatoire), site servi par Vite. Arrêt de tout, et suppression de la base, à la fin.
 *
 *   creerServices(config) → { demarrer(), arreter(), journal(nom), envCommande, durees }
 *
 * Le lanceur refuse une base hors de la machine, un nom qui ne finit pas par « _test », et une base
 * qui existe déjà (il ne travaille que sur celle qu'il a créée).
 */
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { nettoyerTexte } from "./collecte.mjs";

const HOTES_LOCAUX = new Set(["127.0.0.1", "localhost", "::1"]);

/** Refuse toute destination hors de l'environnement de test, avant la moindre préparation. */
export const verifierDestination = ({ db }) => {
  if (!HOTES_LOCAUX.has(db.hote)) throw new Error(`Base refusée : ${db.hote} n'est pas cette machine.`);
  if (!/^[a-z0-9_]+_test$/.test(db.nom)) throw new Error(`Base refusée : « ${db.nom} » doit finir par « _test » (lettres, chiffres, _).`);
};

const attendre = async (url, delaiMs, processus, nom) => {
  const fin = Date.now() + delaiMs;
  while (Date.now() < fin) {
    if (processus && processus.exitCode !== null) throw new Error(`${nom} s'est arrêté (code ${processus.exitCode}).`);
    try {
      const reponse = await fetch(url);
      if (reponse.ok) return;
    } catch {
      // pas encore prêt
    }
    await new Promise((r) => setTimeout(r, 1_000));
  }
  throw new Error(`${nom} ne répond pas sur ${url} après ${Math.round(delaiMs / 1000)} s.`);
};

/** Crée les services d'une exécution. `config` vient du lanceur (ports, base, solveur, racine). */
export const creerServices = (config) => {
  const { racine, front, db, ports, solveur } = config;
  const journaux = new Map();
  const processus = [];
  const durees = {};
  let conteneur = null;
  let baseCreee = false;

  // Réglages du parcours du premier administrateur, lus par son serveur et par la commande
  Object.assign(process.env, { PREMIER_ADMIN_DB: db.nom, PREMIER_ADMIN_PORT_API: String(ports.api), PREMIER_ADMIN_PORT_SITE: String(ports.site), DB_HOST: db.hote, DB_PORT: String(db.port), DB_USER: db.utilisateur, DB_PASSWORD: db.motDePasse });
  const { environnementBase } = createRequire(import.meta.url)("../premier-admin/environnement.cjs");
  const envCommande = { ...process.env, ...environnementBase() };

  const garder = (nom, flux) => {
    const lignes = journaux.get(nom) ?? [];
    journaux.set(nom, lignes);
    flux?.on("data", (morceau) => {
      lignes.push(...String(morceau).split(/\r?\n/).filter(Boolean));
      if (lignes.length > 400) lignes.splice(0, lignes.length - 400);
    });
  };

  const lancer = (nom, commande, args, env, cwd = front) => {
    const p = spawn(commande, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    garder(nom, p.stdout);
    garder(nom, p.stderr);
    processus.push(p);
    return p;
  };

  const mysql = async () => (await import(pathToFileURL(path.join(racine, "backend/node_modules/mysql2/promise.js")).href)).default;
  const connexion = async () => (await mysql()).createConnection({ host: db.hote, port: db.port, user: db.utilisateur, password: db.motDePasse });

  const chrono = async (nom, action) => {
    const t0 = Date.now();
    try {
      return await action();
    } catch (erreur) {
      throw Object.assign(new Error(erreur.message), { phase: nom });
    } finally {
      durees[nom] = Date.now() - t0;
    }
  };

  const demarrerSolveur = async () => {
    if (solveur.url) return attendre(`${solveur.url}/health`, 30_000, null, "Le solveur fourni");
    conteneur = `planner-recette-solveur-${process.pid}`;
    lancer("solveur", "docker", ["run", "--rm", "--name", conteneur, "-p", `${solveur.port}:8080`, "-e", `SOLVER_TOKEN=${solveur.jeton}`, solveur.image]);
    await attendre(`http://127.0.0.1:${solveur.port}/health`, 180_000, null, "Le solveur");
  };

  const creerBase = async () => {
    const c = await connexion();
    try {
      // Sans IF NOT EXISTS : une base existante n'est pas la nôtre, on s'arrête
      await c.query(`CREATE DATABASE \`${db.nom}\` CHARACTER SET utf8mb4`);
      baseCreee = true;
    } finally {
      await c.end();
    }
  };

  const demarrerServeur = async () => {
    const env = {
      ...envCommande,
      SOLVER_URL: solveur.url || `http://127.0.0.1:${solveur.port}`,
      SOLVER_TOKEN: solveur.jeton,
      JWT_SECRET: config.secrets.jwt,
      JWT_ACCESS_SECRET: config.secrets.jwt,
      CSRF_SECRET: config.secrets.csrf,
      PUSH_DISABLED: "true",
    };
    const p = lancer("serveur", process.execPath, ["tests/premier-admin/serveur.mjs"], env);
    await attendre(`http://127.0.0.1:${ports.api}/health`, 300_000, p, "Le serveur");
  };

  const demarrerSite = async () => {
    const vite = path.join(front, "node_modules/vite/bin/vite.js");
    const env = { ...process.env, VITE_PROXY_TARGET: `http://localhost:${ports.api}`, VITE_API_URL: "/api" };
    const p = lancer("site", process.execPath, [vite, "--config", "tests/recette/vite.recette.config.mjs", "--port", String(ports.site), "--strictPort"], env);
    await attendre(`http://localhost:${ports.site}/`, 90_000, p, "Le site");
  };

  return {
    envCommande,
    durees,
    /** Lignes nettoyées du journal d'un service (les 40 dernières), pour une synthèse d'échec. */
    journal: (nom) => (journaux.get(nom) ?? []).slice(-40).map((l) => nettoyerTexte(l, 300)),
    /** Vrai si le serveur ou le site s'est arrêté pendant la recette. */
    enPanne: () => processus.some((p) => p.exitCode !== null && p.spawnargs.some((a) => /serveur\.mjs|vite\.js/.test(a))),
    demarrer: async () => {
      await chrono("solveur", demarrerSolveur);
      await chrono("base", creerBase);
      await chrono("serveur et migrations", demarrerServeur);
      await chrono("site", demarrerSite);
    },
    arreter: async () => {
      for (const p of processus) if (p.exitCode === null) p.kill();
      if (conteneur) {
        try {
          execFileSync("docker", ["rm", "-f", conteneur], { stdio: "ignore" });
        } catch {
          // déjà arrêté
        }
      }
      if (baseCreee && !config.garderBase) {
        const c = await connexion();
        await c.query(`DROP DATABASE IF EXISTS \`${db.nom}\``).finally(() => c.end());
      }
    },
  };
};
