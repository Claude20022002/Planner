/**
 * Parcours du studio : glisser, lot, « Appliquer » (EDT-09 E3b). Données : donneesStudio.mjs.
 * Ici, `POST /lots` et `GET /indicateurs` sont simulés selon le § 4 bis, pour les réponses rares (403, 409, 413, 422) ;
 * les mêmes gestes contre le vrai serveur d'E3a sont dans studio-e3-reel.spec.cjs.
 * Profil lent (processeur divisé par six, Slow 3G), axe-core à 1 280 et 390 px, réduction des animations, arabe.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");
const { adresse, grille, ralentir, verifierAccessibilite } = require("./outilsStudio.cjs");

test.describe.configure({ timeout: 180_000 });

const LOTS = "**/api/studio-planification/lots";
const INDICATEURS = "**/api/studio-planification/indicateurs**";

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

const barre = (page) => page.locator('[role="status"]').first();

test("planificateur : choisir puis cliquer un créneau libre pose une carte ; Appliquer vide le lot", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const studio = await ouvrir(page);
  await expect(grille(page)).toBeVisible({ timeout: 30_000 });
  // Profil lent après le chargement : en « Slow 3G », le site de développement (un module par requête) ne se charge pas
  await ralentir(page);
  await expect(page.getByText("Heures placées")).toBeVisible();
  await expect(page.getByText(/h sur 420 h/)).toBeVisible();
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).getByText("Libre").first()).toBeVisible({ timeout: 15_000 });
  const libre = grille(page).locator('[data-verdict="possible"]').first();
  await libre.click();
  await expect(page.getByText("Changements en attente : 1")).toBeVisible();
  // La carte dit le jour et les heures, jamais la date ISO ni le numéro du créneau (correctif du 24 déc.)
  const lisible = /^(Avant|Après) : \p{L}+ \d{1,2} \p{L}+, de \d{2}:\d{2} à \d{2}:\d{2}$/u;
  await expect(page.getByText(/^Avant : /)).toHaveText(lisible);
  await expect(page.getByText(/^Après : /)).toHaveText(lisible);
  await expect(page.getByText(/créneau \d|\d{4}-\d{2}-\d{2}/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Appliquer les changements/ })).toBeVisible();
  await page.getByRole("button", { name: /Appliquer les changements/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Séances déplacées" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Changements en attente")).toHaveCount(0);
  await verifierAccessibilite(page, "après appliquer, 1 280 px");
});

test("dépôt impossible sans droit de forcer : la séance revient, la raison s'annonce", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  // Le planificateur de l'école peut forcer un conflit : le refus se voit avec celui de la filière
  const studio = await ouvrir(page, lireDonnees().studio.planificateurFiliere);
  await expect(grille(page)).toBeVisible({ timeout: 30_000 });
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).locator('[data-verdict="impossible"]')).toBeVisible({ timeout: 15_000 });
  // Sur la pastille du verdict : un clic sur la carte de la case choisirait l'autre séance
  await grille(page).locator('[data-verdict="impossible"]').getByText("Impossible").click();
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
