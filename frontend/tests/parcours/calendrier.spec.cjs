/**
 * Parcours « calendrier de l'école » (lot B-7 : un parcours avant de découper
 * pages/gestion/Calendrier.jsx). L'année 2025-2026 commence en 2025 : le choix 6
 * refuse cette plage. On vise 2026-2027, déjà dans les données des parcours
 * (1er septembre 2026 au 31 juillet 2027, marquée active), entièrement dans
 * la couverture 2026-2028. L'option du sélecteur porte ce libellé seul :
 * la pastille « Année active » est à côté, elle n'est pas dans l'option.
 * Le Maroc se choisit par l'API : l'écran d'identité est déjà couvert
 * par le parcours ADM-11. Les fériés ajoutés et le pays sont retirés à la fin.
 * Le férié du 15 mars 2027, posé par la préparation, reste : la génération s'en sert.
 * La fermeture d'essai est en septembre 2026, dans l'année, hors des séances déjà posées.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf } = require("./outils.cjs");

test.setTimeout(90_000);

const LIBELLE = "2026-2027";
const DEBUT_ANNEE = "2026-09-01";
const FIN_ANNEE = "2027-07-31";

const annees = async (page) => (await page.request.get("/api/calendrier/annees")).json();

const evenementsDe = async (page) =>
  (await page.request.get(`/api/evenements?date_from=${DEBUT_ANNEE}&date_to=${FIN_ANNEE}`)).json();

/** Retire les événements créés par ce parcours et remet « aucun pays ». */
const retirer = async (page, dejaLa) => {
  const enTetes = await enTeteCsrf(page);
  for (const evenement of await evenementsDe(page)) {
    if (dejaLa.has(evenement.id_evenement)) continue;
    const reponse = await page.request.delete(`/api/evenements/${evenement.id_evenement}`, { headers: enTetes });
    expect(reponse.ok(), await reponse.text()).toBeTruthy();
  }
  const remise = await page.request.put("/api/etablissement", { headers: enTetes, data: { pays_feries: null } });
  expect(remise.ok(), await remise.text()).toBeTruthy();
};

test("calendrier : fériés du Maroc, date confirmée, fermeture créée, modifiée puis supprimée", async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  const annee = (await annees(page)).find((a) => a.libelle === LIBELLE);
  expect(annee, "année 2026-2027 des parcours").toBeTruthy();
  expect(annee.date_debut).toBe(DEBUT_ANNEE);
  expect(annee.date_fin).toBe(FIN_ANNEE);
  expect(annee.active, "marqueur d'année active des données de génération").toBe(true);
  const dejaLa = new Set((await evenementsDe(page)).map((e) => e.id_evenement));

  try {
    const enTetes = await enTeteCsrf(page);
    const pays = await page.request.put("/api/etablissement", { headers: enTetes, data: { pays_feries: "MA" } });
    expect(pays.ok(), await pays.text()).toBeTruthy();

    await page.goto("/gestion/calendrier");
    await page.getByRole("combobox", { name: "Année universitaire" }).click();
    await page.getByRole("option", { name: LIBELLE, exact: true }).click();

    await page.getByRole("button", { name: "Ajouter les fériés · Maroc" }).click();
    await expect(page.getByText("Événements ajoutés : 12, dont 4 à confirmer")).toBeVisible();
    const aConfirmer = page.getByRole("row").filter({ has: page.getByRole("button", { name: "Confirmer" }) });
    const avant = await aConfirmer.count();
    expect(avant).toBeGreaterThan(0);
    await aConfirmer.first().getByRole("button", { name: "Confirmer" }).click();
    await page.getByRole("dialog", { name: /Confirmer la date/ }).getByRole("button", { name: "Confirmer" }).click();
    await expect(page.getByText(/Date confirmée/)).toBeVisible();
    await expect(aConfirmer).toHaveCount(avant - 1);

    await page.getByRole("button", { name: "Ajouter un événement" }).click();
    const evenement = page.getByRole("dialog", { name: "Ajouter un événement" });
    await evenement.getByRole("textbox", { name: "Intitulé" }).fill("Fermeture pour travaux");
    await evenement.getByRole("combobox", { name: "Type" }).click();
    await page.getByRole("option", { name: "Autre" }).click();
    await evenement.getByLabel("Début").fill("2026-09-16");
    await evenement.getByLabel("Fin").fill("2026-09-17");
    const bloque = evenement.getByRole("switch", { name: "Aucune séance sur ces dates" });
    await bloque.check();
    await expect(bloque).toBeChecked();
    await evenement.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByText("Événement enregistré")).toBeVisible();
    const fermeture = page.getByRole("row", { name: /Fermeture pour travaux/ });
    await expect(fermeture).toContainText("Bloquées");

    await page.getByRole("button", { name: "Modifier Fermeture pour travaux", exact: true }).click();
    const edition = page.getByRole("dialog", { name: "Modifier l’événement" });
    await edition.getByRole("textbox", { name: "Intitulé" }).fill("Fermeture du bâtiment");
    await edition.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.getByRole("row", { name: /Fermeture du bâtiment/ })).toBeVisible();
    await page.getByRole("button", { name: "Supprimer Fermeture du bâtiment", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Supprimer" }).click();
    await expect(page.getByRole("row", { name: /Fermeture du bâtiment/ })).toHaveCount(0);
  } finally {
    await retirer(page, dejaLa);
  }
});
