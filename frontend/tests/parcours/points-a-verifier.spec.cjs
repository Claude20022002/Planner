/**
 * Points à vérifier d'un devoir (COU-17). L'interrupteur est éteint : les réponses du devoir sont simulées.
 * L'étudiant coche avant d'envoyer, même à 320 px et en arabe ; l'enseignant lit les points et ne peut pas en écrire.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

const POINTS = ["Mon nom est sur la première page", "راجعت الأخطاء الإملائية"];
const DEVOIR = { id: 900001, titre: "Dossier des points", consignes: "Rendre un PDF.", date_limite: "2099-01-10T10:00:00.000Z", ouvert: true, depot_ouvert: true, regle_retard: "accepter", points_a_verifier: POINTS };
const COPIE = { name: "copie.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 essai") };
const PAGE = `/jeux/devoirs-fichier/${DEVOIR.id}`;

const simulerDevoir = (page, devoir = DEVOIR) =>
  page.route(`**/api/devoirs/${DEVOIR.id}/fichier`, (route) => route.fulfill({ json: { devoir, enonce: null, copie: null, rendu: null, copies: [] } }));
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("l'étudiant coche chaque point avant d'envoyer, et garde ses cases après un échec", async ({ page }) => {
  test.setTimeout(120_000);
  const { etudiants, motDePasse } = lireDonnees();
  const envois = [];
  await simulerDevoir(page);
  await page.route(`**/api/devoirs/${DEVOIR.id}/copie**`, (route) => {
    envois.push(route.request().method());
    return route.fulfill(envois.length === 1 ? { status: 500, json: { message: "essai" } } : { json: { ok: true } });
  });
  await seConnecter(page, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(PAGE);

  const points = page.getByRole("group", { name: "À vérifier avant d’envoyer" });
  await expect(points.getByRole("checkbox")).toHaveCount(2);
  const deposer = page.getByRole("button", { name: "Déposer ma copie" });
  await page.locator('input[type="file"]').setInputFiles(COPIE);
  await expect(deposer).toBeDisabled();
  await expect(page.getByText("Il reste 2 points à cocher avant d’envoyer.")).toBeVisible();
  await verifierAxe(page);
  expect(await debordement(page)).toBeLessThanOrEqual(0);

  await points.getByRole("checkbox", { name: POINTS[0] }).check();
  await expect(page.getByText("Il reste 1 point à cocher avant d’envoyer.")).toBeVisible();
  await points.getByRole("checkbox", { name: POINTS[1] }).check();
  await deposer.click();
  await expect(page.getByRole("alert").filter({ hasText: "L’envoi n’a pas abouti" })).toBeVisible();
  for (const point of POINTS) await expect(points.getByRole("checkbox", { name: point })).toBeChecked();

  // La copie arrive : les cases se vident pour la suivante
  await page.locator('input[type="file"]').setInputFiles(COPIE);
  await deposer.click();
  await expect(points.getByRole("checkbox", { name: POINTS[0] })).not.toBeChecked();
  expect(envois).toEqual(["PUT", "PUT"]);

  // En arabe, la page passe de droite à gauche
  await page.evaluate(() => localStorage.setItem("hp.lang", "ar"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("group", { name: "للتحقق قبل الإرسال" }).getByRole("checkbox")).toHaveCount(2);
  expect(await debordement(page)).toBeLessThanOrEqual(0);
});

test("sans point, le dépôt d'une copie est celui d'avant", async ({ page }) => {
  test.setTimeout(120_000);
  const { etudiants, motDePasse } = lireDonnees();
  await simulerDevoir(page, { ...DEVOIR, points_a_verifier: null });
  await seConnecter(page, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await page.goto(PAGE);
  await page.locator('input[type="file"]').setInputFiles(COPIE);
  await expect(page.getByRole("button", { name: "Déposer ma copie" })).toBeEnabled();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
});

test("interrupteur éteint : l'enseignant lit les points, sans pouvoir en écrire", async ({ page }) => {
  test.setTimeout(120_000);
  const { enseignante, motDePasse } = lireDonnees();
  const appels = [];
  await page.route("**/api/devoirs/points-a-verifier**", (route) => { appels.push(route.request().url()); return route.fulfill({ json: { points_a_verifier: POINTS } }); });
  await page.route("**/api/devoirs/fichiers", (route) => route.fulfill({ json: { data: [] } }));
  await simulerDevoir(page);
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await page.goto(PAGE);
  await expect(page.getByRole("heading", { name: "Points à vérifier" })).toBeVisible();
  for (const point of POINTS) await expect(page.getByRole("listitem").filter({ hasText: point })).toBeVisible();
  await expect(page.getByRole("button", { name: "Modifier les points" })).toHaveCount(0);
  await verifierAxe(page);

  await page.goto("/jeux");
  await page.getByRole("button", { name: "Donner un devoir" }).first().click();
  const fenetre = page.getByRole("dialog", { name: "Donner un devoir" });
  await expect(fenetre.getByLabel("Titre")).toBeVisible();
  await expect(fenetre.getByText("Points à vérifier")).toHaveCount(0);
  expect(appels).toEqual([]);
});
