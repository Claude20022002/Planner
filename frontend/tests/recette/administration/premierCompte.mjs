/**
 * Étapes ADM-A01 à ADM-A05 de la recette QUA-13 : base neuve, premier administrateur par la commande
 * d'exploitation (EXP-06), choix du mot de passe, première connexion, double authentification. Même
 * chemin que le parcours tests/premier-admin/premierAdmin.spec.cjs, sur la base de l'exécution.
 * Le lien d'activation, la clé et les codes ne quittent jamais la mémoire.
 *
 * Chaque fonction reçoit le contexte du lanceur et rend le résultat observé.
 */
import { execFile } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect } from "../attentes.mjs";
import { ADMIN } from "../donnees.mjs";

/** La commande d'exploitation, comme la lance le chef sur le serveur ; rend { code, sortie }. */
const commande = (contexte, args) =>
  new Promise((resolve) => {
    execFile(process.execPath, ["outils/premier-admin.js", ...args], { cwd: path.join(contexte.racine, "backend"), env: contexte.envCommande }, (erreur, sortie) =>
      resolve({ code: erreur ? erreur.code : 0, sortie })
    );
  });

const codeApplication = async (contexte, cle) => {
  const { codeDuPas, depuisBase32, pasDe } = await import(pathToFileURL(path.join(contexte.racine, "backend/utils/totp.js")).href);
  return codeDuPas(depuisBase32(cle), pasDe());
};

/** Formulaire de connexion (identifiant et mot de passe). */
export const remplirConnexion = async (page) => {
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Identifiant" }).fill(ADMIN.email);
  await page.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(ADMIN.motDePasse);
  await page.getByRole("button", { name: "Connexion", exact: true }).click();
};

export const baseNeuve = async ({ page, sql }) => {
  await page.goto("/connexion");
  await expect(page.getByRole("heading", { name: /Connexion|Se connecter/ }).first()).toBeVisible();
  const identite = await (await page.request.get("/api/etablissement")).json();
  expect(identite.nom, "nom de l'école d'une base neuve").toBe("Planner");
  const [comptes, campus, salles] = [await sql("SELECT COUNT(*) AS n FROM Users"), await sql("SELECT COUNT(*) AS n FROM Campus"), await sql("SELECT COUNT(*) AS n FROM Salles")].map((r) => Number(r[0].n));
  expect({ comptes, campus, salles }, "contenu d'une base neuve").toEqual({ comptes: 0, campus: 0, salles: 0 });
  return `Identité « ${identite.nom} » (modèle ${identite.modele_edt}) ; ${comptes} compte, ${campus} campus, ${salles} salle.`;
};

export const commandePremierAdmin = async (contexte) => {
  const creation = await commande(contexte, ["--email", ADMIN.email, "--prenom", ADMIN.prenom, "--nom", ADMIN.nom, "--json"]);
  expect(creation.code, "code de la commande").toBe(0);
  contexte.memo.lien = JSON.parse(creation.sortie).lien;
  expect(contexte.memo.lien, "lien à usage unique").toMatch(/^http:\/\/localhost:\d+\//);
  const seconde = await commande(contexte, ["--email", "autre@ecole-alpha.test", "--prenom", "Dominique", "--nom", "Second"]);
  expect(seconde.code, "code de la seconde commande").toBe(2);
  expect(seconde.sortie, "aucun lien pour la seconde commande").toBe("");
  return "Code 0 et un lien à usage unique (gardé en mémoire, jamais écrit) ; la seconde commande est refusée, code 2, sans sortie.";
};

export const choisirMotDePasse = async ({ page, memo }) => {
  await page.goto(memo.lien);
  await expect(page.getByRole("heading", { name: "Choisissez votre mot de passe" })).toBeVisible();
  await page.getByRole("textbox", { name: "Nouveau mot de passe", exact: true }).fill(ADMIN.motDePasse);
  await page.getByRole("textbox", { name: "Confirmer le mot de passe", exact: true }).fill(ADMIN.motDePasse);
  await page.getByRole("button", { name: "Réinitialiser le mot de passe" }).click();
  await expect(page.getByText("Votre mot de passe est enregistré")).toBeVisible();
  const parametres = new URL(memo.lien).searchParams;
  const rejeu = await page.request.post("/api/auth/reset-password", { data: { token: parametres.get("token"), id_user: parametres.get("id"), password: "Une autre phrase de passe" } });
  expect(rejeu.status(), "rejeu du lien").toBe(400);
  delete memo.lien;
  return "« Votre mot de passe est enregistré » ; le rejeu du même lien est refusé (400).";
};

export const premiereConnexion = async ({ page }) => {
  await remplirConnexion(page);
  await expect(page).toHaveURL(/\/securite$/, { timeout: 20_000 });
  await expect(page.getByText("Elle est obligatoire pour les comptes de l’administration")).toBeVisible();
  return "Arrivée sur /securite : « Elle est obligatoire pour les comptes de l’administration ».";
};

export const doubleAuthentification = async (contexte) => {
  const { page } = contexte;
  await page.getByRole("button", { name: "Configurer" }).click();
  const cle = (await page.locator("code").textContent()).replace(/\s/g, "");
  await page.getByLabel("Code de l’application").fill(await codeApplication(contexte, cle));
  await page.getByRole("button", { name: "Activer" }).click();
  const codes = page.locator("ol li");
  await expect(codes).toHaveCount(10);
  await page.getByLabel("J’ai rangé ces codes en lieu sûr").check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page).toHaveURL(/\/dashboard\/admin$/);
  await expect(page.getByRole("heading", { name: "Tableau de bord", level: 1 })).toBeVisible();
  return "Clé affichée en clair, code accepté, 10 codes de secours ; arrivée sur le tableau de bord de l'administration.";
};
