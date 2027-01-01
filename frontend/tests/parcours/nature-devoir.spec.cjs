/**
 * Nature du travail d'un devoir (COU-19). Les réponses du devoir sont simulées.
 * L'étudiant lit les formats et un autre fichier est refusé avant l'envoi, même à 320 px et en arabe ;
 * l'enseignant choisit la nature, puis accepte tous les formats.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

const DEVOIR = { id: 900002, titre: "Dossier des formats", consignes: "Rendre un rapport.", date_limite: "2099-01-10T10:00:00.000Z", ouvert: true, depot_ouvert: true, regle_retard: "accepter", points_a_verifier: null, nature: "rapport" };
const fichier = (name, mimeType) => ({ name, mimeType, buffer: Buffer.from("%PDF-1.4 essai") });
const PDF = fichier("copie.pdf", "application/pdf");
const PHOTO = fichier("copie.png", "image/png");
const PAGE = `/jeux/devoirs-fichier/${DEVOIR.id}`;

const simulerDevoir = (page, lire = () => DEVOIR) =>
  page.route(`**/api/devoirs/${DEVOIR.id}/fichier`, (route) => route.fulfill({ json: { devoir: lire(), enonce: null, copie: null, rendu: null, copies: [] } }));
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("l'étudiant lit les formats, et un autre fichier est refusé avant l'envoi", async ({ page }) => {
  test.setTimeout(120_000);
  const { etudiants, motDePasse } = lireDonnees();
  const envois = [];
  await simulerDevoir(page);
  await page.route(`**/api/devoirs/${DEVOIR.id}/copie**`, (route) => { envois.push(route.request().method()); return route.fulfill({ json: { ok: true } }); });
  await seConnecter(page, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(PAGE);

  await expect(page.getByText("À rendre en PDF ou Word (.docx).", { exact: true })).toBeVisible();
  const champ = page.locator('input[type="file"]');
  expect((await champ.getAttribute("accept")).split(",").sort()).toEqual([".docx", ".pdf"]);
  await champ.setInputFiles(PHOTO);
  await expect(page.getByRole("alert").filter({ hasText: "Ce devoir se rend en PDF ou Word (.docx)." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Déposer ma copie" })).toHaveCount(0);
  await verifierAxe(page);
  expect(await debordement(page)).toBeLessThanOrEqual(0);
  expect(envois).toEqual([]);

  await champ.setInputFiles(PDF);
  await page.getByRole("button", { name: "Déposer ma copie" }).click();
  await expect.poll(() => envois).toEqual(["PUT"]);

  await page.evaluate(() => localStorage.setItem("hp.lang", "ar"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("الصيغ المقبولة: PDF أو Word (.docx).")).toBeVisible();
  expect(await debordement(page)).toBeLessThanOrEqual(0);
});

test("sans nature, le dépôt d'une copie est celui d'avant", async ({ page }) => {
  test.setTimeout(120_000);
  const { etudiants, motDePasse } = lireDonnees();
  await simulerDevoir(page, () => ({ ...DEVOIR, nature: null }));
  await seConnecter(page, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await page.goto(PAGE);
  await page.locator('input[type="file"]').setInputFiles(PHOTO);
  await expect(page.getByRole("button", { name: "Déposer ma copie" })).toBeEnabled();
  await expect(page.getByText("À rendre en")).toHaveCount(0);
});

test("l'enseignant choisit la nature, puis accepte tous les formats après confirmation", async ({ page }) => {
  test.setTimeout(120_000);
  const { enseignante, motDePasse } = lireDonnees();
  let nature = "rapport";
  const changements = [];
  const crees = [];
  await page.route("**/api/devoirs/fichiers", (route) => route.fulfill({ json: { data: [] } }));
  await page.route("**/api/devoirs", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    crees.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, json: { devoir: DEVOIR, notifies: 0 } });
  });
  await simulerDevoir(page, () => ({ ...DEVOIR, nature }));
  await page.route(`**/api/devoirs/${DEVOIR.id}/nature`, (route) => {
    changements.push(route.request().postDataJSON());
    nature = null;
    return route.fulfill({ json: { devoir: { ...DEVOIR, nature } } });
  });
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await page.goto(PAGE);
  await expect(page.getByRole("heading", { name: "Nature du travail" })).toBeVisible();
  await verifierAxe(page);

  // En anglais, toute la fenêtre est traduite, « Annuler » compris ; annuler ne change rien
  await page.evaluate(() => localStorage.setItem("hp.lang", "en"));
  await page.reload();
  await page.getByRole("button", { name: "Accept all formats" }).click();
  const anglais = page.getByRole("dialog", { name: "Accept all formats for this assignment?" });
  await anglais.getByRole("button", { name: "Cancel" }).click();
  await expect(anglais).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Type of work" })).toBeVisible();
  await page.evaluate(() => localStorage.setItem("hp.lang", "fr"));
  await page.reload();

  const ouvrir = page.getByRole("button", { name: "Accepter tous les formats" });
  await ouvrir.click();
  const question = page.getByRole("dialog", { name: "Accepter tous les formats pour ce devoir ?" });
  await expect(question).toContainText("Vous ne pourrez pas revenir à « Rapport ».");
  expect(changements).toEqual([]);
  await question.getByRole("button", { name: "Accepter tous les formats" }).click();
  await expect(page.getByRole("heading", { name: "Nature du travail" })).toHaveCount(0);
  expect(changements).toEqual([{ nature: "autre" }]);

  await page.goto("/jeux");
  await page.getByRole("button", { name: "Donner un devoir" }).first().click();
  const fenetre = page.getByRole("dialog", { name: "Donner un devoir" });
  const choix = fenetre.getByRole("combobox", { name: "Nature du travail" });
  await expect(choix).toContainText("Autre travail");
  await choix.click();
  await page.getByRole("option", { name: "Présentation" }).click();
  await expect(fenetre.getByText("Formats acceptés : PowerPoint (.pptx) ou PDF.")).toBeVisible();
  await fenetre.getByLabel("Titre").fill("Exposé fictif");
  await fenetre.getByRole("button", { name: "Donner un devoir" }).click();
  await expect.poll(() => crees.length).toBe(1);
  expect(crees[0]).toMatchObject({ type: "fichier", titre: "Exposé fictif", nature: "presentation" });
});
