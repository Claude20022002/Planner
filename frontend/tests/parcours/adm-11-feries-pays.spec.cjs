/**
 * ADM-11 : de l'identité de l'école au Calendrier, en français et en anglais,
 * sans pays puis avec un pays. L'année d'essai est en août 2028 (dans la couverture,
 * hors des séances des autres parcours) et elle est retirée à la fin.
 * UIX-03, vague 2 (page 11) : l'identité de l'école passe l'audit axe-core, en français.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf, verifierAxe } = require("./outils.cjs");

test.setTimeout(90_000);

const LIBELLE = "2028-2028";
const DEBUT = "2028-08-01";
const FIN = "2028-08-06";

const langue = async (page, code) => {
  await page.evaluate((codeLangue) => localStorage.setItem("hp.lang", codeLangue), code);
};

const annees = async (page) => (await page.request.get("/api/calendrier/annees")).json();

/** Remet « aucun pays » et retire l'année d'essai avec les événements qu'elle a reçus. */
const remettre = async (page) => {
  const enTetes = await enTeteCsrf(page);
  await page.request.put("/api/etablissement", { headers: enTetes, data: { pays_feries: null } });
  const annee = (await annees(page)).find((a) => a.libelle === LIBELLE);
  if (!annee) return;
  const evenements = await (await page.request.get(`/api/evenements?date_from=${DEBUT}&date_to=${FIN}`)).json();
  for (const evenement of evenements) {
    await page.request.delete(`/api/evenements/${evenement.id_evenement}`, { headers: enTetes });
  }
  await page.request.delete(`/api/calendrier/annees/${annee.id_annee}`, { headers: enTetes });
};

const preparer = async (page) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  await remettre(page);
  const enTetes = await enTeteCsrf(page);
  const creation = await page.request.post("/api/calendrier/annees", {
    headers: enTetes,
    data: { libelle: LIBELLE, date_debut: DEBUT, date_fin: FIN, active: false },
  });
  expect(creation.ok(), await creation.text()).toBeTruthy();
};

const ouvrirAnnee = async (page, nomAnnee) => {
  await page.getByRole("combobox", { name: nomAnnee }).click();
  await page.getByRole("option", { name: LIBELLE }).click();
};

test("français : sans pays, le Calendrier mène au réglage ; le Maroc ajoute une date à confirmer", async ({ page }) => {
  await preparer(page);
  try {
    await page.goto("/gestion/identite");
    const pays = page.getByRole("combobox", { name: "Pays des jours fériés" });
    await expect(pays).toContainText("Aucun pays");
    await expect(page.locator("main .MuiSkeleton-root")).toHaveCount(0);
    await verifierAxe(page);
    await page.goto("/gestion/calendrier");
    await expect(page.getByRole("link", { name: "Choisir le pays des jours fériés" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Ajouter les fériés/ })).toHaveCount(0);

    await page.goto("/gestion/identite");
    await page.getByRole("combobox", { name: "Pays des jours fériés" }).click();
    await page.getByRole("option", { name: "Maroc", exact: true }).click();
    await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
    await expect(page.getByRole("combobox", { name: "Pays des jours fériés" })).toContainText("Maroc");

    await page.goto("/gestion/calendrier");
    await ouvrirAnnee(page, "Année universitaire");
    await page.getByRole("button", { name: "Ajouter les fériés · Maroc" }).click();
    await expect(page.getByText("Événements ajoutés : 1, dont 1 à confirmer")).toBeVisible();
    await expect(page.getByRole("row", { name: /Aïd al-Mawlid/ }).getByRole("button", { name: "Confirmer" })).toBeVisible();
  } finally {
    await remettre(page);
  }
});

test("anglais : sans pays, puis la France, le bilan dit qu'il n'y a rien à confirmer", async ({ page }) => {
  await preparer(page);
  try {
    await langue(page, "en");
    await page.goto("/gestion/identite");
    await expect(page.getByRole("combobox", { name: "Public holiday country" })).toContainText("No country");
    await page.goto("/gestion/calendrier");
    await expect(page.getByRole("link", { name: "Choose the public holiday country" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Add public holidays/ })).toHaveCount(0);

    await page.goto("/gestion/identite");
    await page.getByRole("combobox", { name: "Public holiday country" }).click();
    await page.getByRole("option", { name: "France", exact: true }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("combobox", { name: "Public holiday country" })).toContainText("France");

    await page.goto("/gestion/calendrier");
    await ouvrirAnnee(page, "Academic year");
    await page.getByRole("button", { name: "Add public holidays · France" }).click();
    await expect(page.getByText("Events added: 0, 0 of them to confirm")).toBeVisible();
  } finally {
    await langue(page, "fr");
    await remettre(page);
  }
});
