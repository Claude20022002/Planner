/**
 * Lanceur de la recette automatique QUA-13, lot a (profil administration, de la base neuve au premier
 * mois publié) : `npm run test:recette` depuis frontend/. Crée une base neuve pour l'exécution,
 * démarre le solveur, le serveur et le site, joue le scénario dans Chromium, écrit le rapport (HTML,
 * Markdown, captures) hors du dépôt ou dans un dossier ignoré, arrête tout et supprime la base.
 *
 * Code de sortie : 0 vert (réussites et étapes attendues seulement), 1 régression, 2 infrastructure
 * (démarrage, panne d'un service, délai dépassé, interruption, capture impossible).
 *
 * Variables : DB_HOST (127.0.0.1), DB_PORT (3307), DB_USER (root), DB_PASSWORD (test_root) ;
 * RECETTE_DB (recette_<horodatage>_test ; ne doit pas exister) ; RECETTE_PORT_API (5003),
 * RECETTE_PORT_SITE (5176), RECETTE_PORT_SOLVEUR (8091) ; RECETTE_SOLVEUR_IMAGE
 * (hestim-solver:parcours) ou RECETTE_SOLVEUR_URL et SOLVER_TOKEN (solveur déjà lancé) ;
 * RECETTE_SORTIE (frontend/test-results/recette, ignoré par git) ; RECETTE_SEMAINE (AAAA-MM-JJ) ;
 * RECETTE_DELAI_MIN (20) ; RECETTE_GARDER_BASE=1 ; RECETTE_REVISION (libellé de la révision) ;
 * RECETTE_JUSQUA (identifiant d'étape : arrêt après elle, pour la mise au point).
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ETAPES, PREPARATIONS, PROFIL } from "./catalogue.mjs";
import { brancherCollecte, nettoyerTexte } from "./collecte.mjs";
import { calendrierEssai, jourEcole } from "./donnees.mjs";
import { jouerEtapes, verdict } from "./moteur.mjs";
import { ecrireRapport, mesurerCaptures } from "./rapport/ecrire.mjs";
import { comparerPrecedent } from "./rapport/commun.mjs";
import { creerServices, verifierDestination } from "./services.mjs";
import { IMPLEMENTATIONS } from "./administration/index.mjs";

const front = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const racine = path.resolve(front, "..");
const env = process.env;
const horodatage = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
const journal = (ligne) => process.stdout.write(`[recette] ${ligne}\n`);

const revision = () => {
  if (env.RECETTE_REVISION) return env.RECETTE_REVISION;
  try {
    const sha = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: racine, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    const modifie = execFileSync("git", ["status", "--porcelain", "--", "backend", "frontend/src", "shared"], { cwd: racine, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return modifie ? `${sha} (+ modifications locales)` : sha;
  } catch {
    return "inconnue (pas de dépôt git)";
  }
};

const fuseau = "UTC"; // celui du serveur de recette (tests/premier-admin/environnement.cjs)
const semaine = env.RECETTE_SEMAINE || jourEcole(fuseau);
const config = {
  racine,
  front,
  db: { hote: env.DB_HOST || "127.0.0.1", port: Number(env.DB_PORT || 3307), utilisateur: env.DB_USER || "root", motDePasse: env.DB_PASSWORD || "test_root", nom: env.RECETTE_DB || `recette_${horodatage.replace("-", "_")}_test` },
  ports: { api: Number(env.RECETTE_PORT_API || 5003), site: Number(env.RECETTE_PORT_SITE || 5176) },
  solveur: { url: env.RECETTE_SOLVEUR_URL || null, jeton: env.RECETTE_SOLVEUR_URL ? env.SOLVER_TOKEN : randomBytes(24).toString("hex"), port: Number(env.RECETTE_PORT_SOLVEUR || 8091), image: env.RECETTE_SOLVEUR_IMAGE || "hestim-solver:parcours" },
  secrets: { jwt: randomBytes(32).toString("hex"), csrf: randomBytes(32).toString("hex") },
  garderBase: env.RECETTE_GARDER_BASE === "1",
};
const sortie = path.resolve(env.RECETTE_SORTIE || path.join(front, "test-results/recette"));
const sha = revision();
const dossier = path.join(sortie, `${horodatage}-${sha.split(" ")[0]}`);
const dossierCaptures = path.join(dossier, "captures");

let interrompu = false;
let navigateur = null;
process.on("SIGINT", () => {
  interrompu = true;
  journal("interruption demandée : fin des étapes, rapport, arrêt des services");
  navigateur?.close().catch(() => {});
});

const debut = Date.now();
const meta = { sha, perimetre: `lot ${PROFIL.lot} · ${PROFIL.titre}`, profil: PROFIL.titre, profilId: PROFIL.id, debut: new Date(debut).toISOString(), base: config.db.nom, solveur: config.solveur.url ? `fourni (${config.solveur.url})` : config.solveur.image, fuseau, semaine, durees: {} };
let demarrage = null;
let etapes = [];
let services = null;

try {
  verifierDestination(config);
  fs.mkdirSync(dossierCaptures, { recursive: true });
  const calendrier = calendrierEssai(semaine);
  journal(`base ${config.db.nom} · rapport ${dossier}`);
  services = creerServices(config);
  try {
    await services.demarrer();
  } catch (erreur) {
    const service = /solveur/.test(erreur.phase) ? "solveur" : /site/.test(erreur.phase) ? "site" : "serveur";
    demarrage = { phase: erreur.phase ?? "démarrage", message: nettoyerTexte(erreur.message), journal: services.journal(service) };
    journal(`démarrage en échec (${demarrage.phase}) : ${demarrage.message}`);
  }
  Object.assign(meta.durees, services.durees);

  const t0 = Date.now();
  let page = null;
  const profils = {};
  let sqlConnexion = null;
  if (!demarrage) {
    navigateur = await chromium.launch();
    // Un contexte par profil : l'administration, et l'enseignant pour son action partagée
    const ouvrirPage = async () => {
      const c = await navigateur.newContext({ baseURL: `http://localhost:${config.ports.site}`, locale: "fr-FR", timezoneId: fuseau, viewport: { width: 1280, height: 900 } });
      c.setDefaultTimeout(30_000);
      return c.newPage();
    };
    page = await ouvrirPage();
    // Préchauffage : la première page assemble les dépendances du site (jusqu'à une minute ou plus
    // dans un dossier neuf) ; ce temps est compté à l'infrastructure, pas à la première étape
    const t = Date.now();
    try {
      await page.goto("/connexion", { timeout: 240_000, waitUntil: "load" });
      await page.getByRole("textbox", { name: "Identifiant" }).waitFor({ timeout: 240_000 });
    } catch (erreur) {
      demarrage = { phase: "préchauffage du site", message: nettoyerTexte(erreur.message), journal: services.journal("site") };
    } finally {
      meta.durees["préchauffage du site"] = Date.now() - t;
    }
    const pageEnseignant = await ouvrirPage();
    profils.enseignant = { page: pageEnseignant, collecte: brancherCollecte(pageEnseignant) };
    const mysql = (await import(pathToFileURL(path.join(racine, "backend/node_modules/mysql2/promise.js")).href)).default;
    sqlConnexion = await mysql.createConnection({ host: config.db.hote, port: config.db.port, user: config.db.utilisateur, password: config.db.motDePasse, database: config.db.nom });
  }
  const finAu = debut + Number(env.RECETTE_DELAI_MIN || 20) * 60_000;
  let apresArret = false;
  etapes = await jouerEtapes({
    etapes: ETAPES,
    implementations: IMPLEMENTATIONS,
    dossierCaptures,
    finAu,
    journal,
    contexte: { page, collecte: page ? brancherCollecte(page) : null, profils, calendrier, memo: {}, racine, envCommande: services.envCommande, sql: async (requete) => (await sqlConnexion.query(requete))[0] },
    arret: (etape) => {
      if (demarrage) return "démarrage en échec";
      if (interrompu) return "interruption";
      if (services.enPanne()) return "le serveur ou le site s'est arrêté";
      if (apresArret) return `arrêt demandé après ${env.RECETTE_JUSQUA}`;
      if (etape.id === env.RECETTE_JUSQUA) apresArret = true;
      return null;
    },
  });
  meta.durees["scénario"] = Date.now() - t0;
  await sqlConnexion?.end().catch(() => {});
  await navigateur?.close().catch(() => {});
} catch (erreur) {
  demarrage ??= { phase: "préparation", message: nettoyerTexte(erreur.message), journal: [] };
  journal(`préparation en échec : ${demarrage.message}`);
} finally {
  await services?.arreter().catch((erreur) => journal(`arrêt des services incomplet : ${nettoyerTexte(erreur.message)}`));
}

const t1 = Date.now();
const rapport = { meta, demarrage, etapes, preparations: PREPARATIONS, verdict: verdict(etapes, { demarrage }), precedent: comparerPrecedent(sortie, dossier, etapes) };
Object.assign(meta, mesurerCaptures(dossierCaptures), { fin: new Date().toISOString(), dureeMs: Date.now() - debut });
const index = ecrireRapport(dossier, rapport);
meta.durees["écriture du rapport"] = Date.now() - t1;
ecrireRapport(dossier, rapport);
journal(`verdict ${rapport.verdict.couleur} (code ${rapport.verdict.code}) · ${index}`);
process.exit(rapport.verdict.code);
