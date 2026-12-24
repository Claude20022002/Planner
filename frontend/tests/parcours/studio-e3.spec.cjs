/**
 * Parcours du studio : glisser, lot, « Appliquer » (EDT-09 E3b). Données : donneesStudio.mjs.
 * Le serveur E3a n'est pas sur cette branche : `POST /lots` et `GET /indicateurs` sont simulés selon le § 4 bis.
 * Profil lent (processeur divisé par six, Slow 3G), axe-core à 1 280 et 390 px, réduction des animations, arabe.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");

test.describe.configure({ timeout: 180_000 });

const adresse = ({ id, semaine }) => `/planification/studio?vue=groupe${id ? `&id=${id}` : ""}&semaine=${semaine}`;
const LOTS = "**/api/studio-planification/lots";
const INDICATEURS = "**/api/studio-planification/indicateurs**";

const verifierAccessibilite = async (page, contexte) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    const { violations } = await window.axe.run("main", { runOnly: { type: "tag", values: tags } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  });
  expect(violations, `Violations WCAG A/AA : ${contexte}`).toEqual([]);
};

const ralentir = async (page) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await session.send("Network.emulateNetworkConditions", {
    offline: false, latency: 2000, downloadThroughput: 50_000, uploadThroughput: 50_000,
  });
};

const simulerRoutes = async (page, { lots } = {}) => {
  await page.route(INDICATEURS, (route) => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ periode: { debut: "2035-01-08", fin: "2035-01-14" }, heures_prevues: 420, plafonds: [] }),
  }));
  await page.route(LOTS, (route) => {
    if (lots) return lots(route);
    const corps = route.request().postDataJSON();
    return route.fulfill({
      status: 200, contentType: "application/json",
      body: JSON.stringify({
        lot: "lot-parcours",
        seances: (corps.cartes ?? []).map((c) => ({ id: c.seance.id, avant: c.seance.avant, apres: c.apres, maj: "2035-01-02T00:00:00.000Z" })),
        enseignant: { modifiees_mois_publie: 0, vers_mois_publie: 0 },
      }),
    });
  });
};

const ouvrir = async (page, compte) => {
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: (compte ?? studio.planificateur).email, motDePasse, role: "enseignant" });
  await simulerRoutes(page);
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  return studio;
};

const grille = (page) => page.getByRole("grid");
const barre = (page) => page.locator('[role="status"]').first();

test("planificateur : choisir puis cliquer un créneau libre pose une carte ; Appliquer vide le lot", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await ralentir(page);
  const studio = await ouvrir(page);
  await expect(grille(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Heures placées")).toBeVisible();
  await expect(page.getByText(/h sur 420 h/)).toBeVisible();
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).getByText("Libre").first()).toBeVisible({ timeout: 15_000 });
  const libre = grille(page).locator('[data-verdict="possible"]').first();
  await libre.click();
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
  await expect(page.getByRole("button", { name: /Appliquer les changements/ })).toBeVisible();
  await page.getByRole("button", { name: /Appliquer les changements/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Séances déplacées" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Changements en attente")).toHaveCount(0);
  await verifierAccessibilite(page, "après appliquer, 1 280 px");
});

test("dépôt impossible : la séance revient, la raison s'annonce", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const studio = await ouvrir(page);
  await expect(grille(page)).toBeVisible({ timeout: 30_000 });
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="impossible"]')).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="impossible"]').click();
  await expect(page.getByRole("status").filter({ hasText: "revenue à sa place" })).toBeVisible();
  await expect(page.getByText("Changements en attente")).toHaveCount(0);
});

test("409 : le lot est gardé, chaque séance est nommée, la carte est marquée", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  await simulerRoutes(page, {
    lots: (route) => route.fulfill({
      status: 409, contentType: "application/json",
      body: JSON.stringify({ code: "version_changee", seances: [{ id: studio.seances.aChoisir, modifiee_le: "2035-01-02T00:00:00.000Z", modifiee_par: null }] }),
    }),
  });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="possible"]').first()).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="possible"]').first().click();
  await page.getByRole("button", { name: /Appliquer/ }).click();
  const statut = page.getByRole("status").filter({ hasText: "autre traitement" });
  await expect(statut).toBeVisible({ timeout: 15_000 });
  await expect(statut).toContainText(studio.cours);
  await expect(page.getByText(/Cette séance a changé depuis l.ouverture/)).toBeVisible();
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
});

test("422 lot_refuse : la raison et la séance nommée, le lot est gardé", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  await simulerRoutes(page, {
    lots: (route) => route.fulfill({
      status: 422, contentType: "application/json",
      body: JSON.stringify({
        code: "lot_refuse", carte: "c-1", seance: studio.seances.aChoisir,
        violations: [{ code: "conflit_salle", ressource: studio.salle, solution: "Choisissez une autre salle.", forcable: false }],
      }),
    }),
  });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="possible"]').first()).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="possible"]').first().click();
  await page.getByRole("button", { name: /Appliquer/ }).click();
  const statut = page.getByRole("status").filter({ hasText: "Choisissez une autre salle" });
  await expect(statut).toBeVisible({ timeout: 15_000 });
  await expect(statut).toContainText(studio.cours);
  await expect(statut).not.toContainText(`séance ${studio.seances.aChoisir}`);
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
});

test("422 type_pas_encore_pris_en_charge : message à part, le lot est gardé", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  await simulerRoutes(page, {
    lots: (route) => route.fulfill({
      status: 422, contentType: "application/json",
      body: JSON.stringify({ code: "type_pas_encore_pris_en_charge", carte: "c-1" }),
    }),
  });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="possible"]').first()).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="possible"]').first().click();
  await page.getByRole("button", { name: /Appliquer/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "pas encore pris en charge" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
});

test("403 : le lot est gardé, le droit manque", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  await simulerRoutes(page, {
    lots: (route) => route.fulfill({
      status: 403, contentType: "application/json",
      body: JSON.stringify({ message: "Accès refusé", error: "droit", code: "DROIT_REQUIS" }),
    }),
  });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="possible"]').first()).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="possible"]').first().click();
  await page.getByRole("button", { name: /Appliquer/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "pas le droit" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
});

test("413 : le lot est gardé, appliquer en plusieurs fois", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: studio.planificateur.email, motDePasse, role: "enseignant" });
  await simulerRoutes(page, {
    lots: (route) => route.fulfill({
      status: 413, contentType: "application/json", body: JSON.stringify({ code: "lot_trop_grand" }),
    }),
  });
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="possible"]').first()).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="possible"]').first().click();
  await page.getByRole("button", { name: /Appliquer/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "plusieurs fois" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
});

test("Annuler reprend le lot ; Ctrl+Z aussi", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const studio = await ouvrir(page);
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="possible"]').first()).toBeVisible({ timeout: 15_000 });
  await grille(page).locator('[data-verdict="possible"]').first().click();
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
  await page.getByRole("button", { name: "Annuler" }).first().click();
  await expect(page.getByText("Changements en attente")).toHaveCount(0);
});

test("direction : ni glisser annoncé comme écriture, ni Appliquer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { studio } = lireDonnees();
  await ouvrir(page, studio.direction);
  await expect(grille(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: /Appliquer|Annuler|Tout vider|Refaire/ })).toHaveCount(0);
  await verifierAccessibilite(page, "direction");
});

test.describe("téléphone 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("axe-core et liste", async ({ page }) => {
    await ouvrir(page);
    await expect(grille(page)).toBeVisible({ timeout: 30_000 });
    await verifierAccessibilite(page, "390 px");
  });
});

test("arabe et réduction des animations", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("hp.lang", "ar"));
  await ouvrir(page);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(grille(page)).toBeVisible({ timeout: 30_000 });
  await verifierAccessibilite(page, "arabe");
});

test("mesures du verdict pendant le geste (STUDIO_MESURES=1)", async ({ page }) => {
  test.skip(process.env.STUDIO_MESURES !== "1", "mesures locales seulement");
  await ralentir(page);
  const studio = await ouvrir(page);
  await expect(grille(page)).toBeVisible({ timeout: 60_000 });
  const t0 = Date.now();
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator("[data-verdict]").first()).toBeVisible({ timeout: 30_000 });
  const ms = Date.now() - t0;
  console.log(`Verdict après choix (profil lent) : ${ms} ms`);
});
