/**
 * Parcours du premier administrateur d'une base neuve (EXP-06) : la commande d'exploitation crée le
 * compte et rend le lien (sortie JSON, gardée en mémoire, jamais écrite) ; la personne choisit son
 * mot de passe, se connecte, configure la double authentification (code calculé depuis la clé
 * affichée en clair), range ses codes de secours, arrive sur la grille des applications, puis revient avec un code
 * de secours. Étape 1 du profil « administrateur » de la recette QUA-13.
 */
const path = require("node:path");
const { execFile } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { test, expect } = require("@playwright/test");
const { environnementBase } = require("./environnement.cjs");

const BACKEND = path.resolve(__dirname, "../../../backend");
const PERSONNE = { email: "direction@exemple.org", prenom: "Alix", nom: "Durand" };
const MOT_DE_PASSE = "Une phrase de passe pour la rentrée";

/** La commande, comme la lance le chef sur le serveur ; rend { code, sortie, erreurs }. */
const commande = (args) =>
  new Promise((resolve) => {
    execFile(process.execPath, ["outils/premier-admin.js", ...args], { cwd: BACKEND, env: { ...process.env, ...environnementBase() } }, (erreur, sortie, erreurs) =>
      resolve({ code: erreur ? erreur.code : 0, sortie, erreurs })
    );
  });

const codeApplication = async (cle) => {
  const { codeDuPas, depuisBase32, pasDe } = await import(pathToFileURL(path.join(BACKEND, "utils/totp.js")).href);
  return codeDuPas(depuisBase32(cle), pasDe());
};

test.describe.configure({ mode: "serial" });
// Premier chargement du site par Vite, deux appels de la commande, trois connexions : comme les autres parcours
test.setTimeout(120_000);

test("de la commande au tableau de l'administration, double authentification comprise", async ({ page, context }) => {
  const creation = await commande(["--email", PERSONNE.email, "--prenom", PERSONNE.prenom, "--nom", PERSONNE.nom, "--json"]);
  expect(creation.code, creation.erreurs).toBe(0);
  const { lien } = JSON.parse(creation.sortie);

  // La base a maintenant un administrateur : la commande refuse d'en créer un second
  const seconde = await commande(["--email", "autre@exemple.org", "--prenom", "Sam", "--nom", "Martin"]);
  expect(seconde.code).toBe(2);
  expect(seconde.sortie).toBe("");

  // 1. Le lien : choisir son mot de passe
  await page.goto(lien);
  await expect(page.getByRole("heading", { name: "Choisissez votre mot de passe" })).toBeVisible();
  await page.getByRole("textbox", { name: "Nouveau mot de passe", exact: true }).fill(MOT_DE_PASSE);
  await page.getByRole("textbox", { name: "Confirmer le mot de passe", exact: true }).fill(MOT_DE_PASSE);
  await page.getByRole("button", { name: "Réinitialiser le mot de passe" }).click();
  await expect(page.getByText("Votre mot de passe est enregistré")).toBeVisible();

  // Le même lien ne sert pas deux fois
  const parametres = new URL(lien).searchParams;
  const rejeu = await page.request.post("/api/auth/reset-password", { data: { token: parametres.get("token"), id_user: parametres.get("id"), password: "Une autre phrase de passe" } });
  expect(rejeu.status()).toBe(400);

  // 2. Connexion : la double authentification passe avant tout le reste
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Identifiant" }).fill(PERSONNE.email);
  await page.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(MOT_DE_PASSE);
  await page.getByRole("button", { name: "Connexion", exact: true }).click();
  await expect(page).toHaveURL(/\/securite$/, { timeout: 20_000 });
  await expect(page.getByText("Elle est obligatoire pour les comptes de l’administration")).toBeVisible();

  // 3. Configuration : la clé affichée en clair (téléphone seul, sans scanner), puis le code
  await page.getByRole("button", { name: "Configurer" }).click();
  const cle = (await page.locator("code").textContent()).replace(/\s/g, "");
  await page.getByLabel("Code de l’application").fill(await codeApplication(cle));
  await page.getByRole("button", { name: "Activer" }).click();

  // 4. Codes de secours, montrés une fois
  const codes = page.locator("ol li");
  await expect(codes).toHaveCount(10);
  const secours = (await codes.first().textContent()).trim();
  await page.getByLabel("J’ai rangé ces codes en lieu sûr").check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page).toHaveURL(/\/applications$/);

  // 5. Retour le lendemain : mot de passe puis code (ici un code de secours)
  await context.clearCookies();
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Identifiant" }).fill(PERSONNE.email);
  await page.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(MOT_DE_PASSE);
  await page.getByRole("button", { name: "Connexion", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Double authentification" })).toBeVisible();
  await page.getByRole("textbox", { name: "Code" }).fill(secours);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/applications$/, { timeout: 20_000 });
  await page.goto("/dashboard/admin");
  await expect(page).toHaveURL(/\/dashboard\/admin$/);
});
