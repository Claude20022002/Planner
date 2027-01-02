/** Parcours EDT-09 E4a : clavier, menu, salle, focus et toucher sur le jeu fictif du parcours. */
const { test, expect } = require("@playwright/test");
const { caseStudio, grille, ouvrirStudio, seanceStudio, verifierAccessibilite } = require("./outilsStudio.cjs");
const { plusJours } = require("./outils.cjs");

const LARGE = { width: 1280, height: 900 };
const etat = (page) => page.locator("main [role='status']").first();
const changements = (page) => page.getByText("Changements en attente : 1");
const OCCUPE = "impossible";

test.describe.configure({ timeout: 150_000 });
test.use({ viewport: LARGE });

test("Entrée sur la case occupée annonce le refus ; Échap rend la main à la séance", async ({ page }) => {
  const studio = await ouvrirStudio(page, "planificateurFiliere");
  const source = seanceStudio(page, studio.seances.aChoisir);
  const occupee = caseStudio(page, plusJours(studio.lundi, 1), "09:00");
  await source.press("Enter");
  await expect(occupee).toHaveAttribute("data-verdict", OCCUPE);
  await page.keyboard.press("ArrowRight");
  await expect(occupee).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(etat(page)).toContainText("La séance est revenue à sa place.");
  await expect(source).toHaveAttribute("aria-pressed", "true");
  await expect(changements(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
});

test("un clic sur la carte occupée vise la séance choisie et ouvre le forçage", async ({ page }) => {
  const studio = await ouvrirStudio(page);
  const source = seanceStudio(page, studio.seances.aChoisir);
  const autre = seanceStudio(page, studio.seances.occupe);
  const occupee = caseStudio(page, plusJours(studio.lundi, 1), "09:00");
  await source.click();
  await expect(occupee).toHaveAttribute("data-verdict", OCCUPE);
  const motif = page.getByLabel("Pourquoi poser cette séance malgré le conflit");
  await occupee.press("Enter");
  await expect(motif).toBeFocused();
  await page.getByRole("button", { name: "Renoncer" }).click();
  await autre.click();
  await expect(motif).toBeFocused();
  await expect(source).toHaveAttribute("aria-pressed", "true");
  await expect(autre).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Renoncer" }).click();
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
  await autre.click();
  await expect(autre).toHaveAttribute("aria-pressed", "true");
});

test("un compte de direction continue de choisir une autre séance en cliquant sa carte", async ({ page }) => {
  const studio = await ouvrirStudio(page, "direction");
  await seanceStudio(page, studio.seances.aChoisir).click();
  const autre = seanceStudio(page, studio.seances.occupe);
  await autre.click();
  await expect(autre).toHaveAttribute("aria-pressed", "true");
  await expect(changements(page)).toHaveCount(0);
});

test("la grille tient à 1 280 px ; F6 parcourt les zones et les pages gardent les changements", async ({ page }) => {
  const studio = await ouvrirStudio(page);
  await expect(page.locator('[data-forme="grille"]')).toBeVisible();
  const source = seanceStudio(page, studio.seances.aChoisir);
  const cible = caseStudio(page, studio.lundi, "10:45");
  await source.press("Enter");
  await expect(cible).toHaveAttribute("data-verdict", "possible");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(changements(page)).toBeVisible();
  await expect(source).toBeFocused();
  for (const zone of ["volet", "suivi", "bandeau", "indicateurs", "grille"]) {
    await page.keyboard.press("F6");
    await expect(page.locator(`[data-zone-studio="${zone}"] :focus`)).toHaveCount(1);
  }
  await expect(source).toBeFocused();
  await page.keyboard.press("Shift+F6");
  await expect(page.getByRole("region", { name: "Indicateurs de la semaine" })).toBeFocused();

  const suivante = plusJours(studio.lundi, 7);
  const lectureSuivante = page.waitForResponse((r) => r.url().includes(`semaine=${suivante}`));
  await page.keyboard.press("PageDown");
  expect((await lectureSuivante).ok()).toBe(true);
  await expect(page).toHaveURL(new RegExp(`semaine=${suivante}`));
  const lectureRetour = page.waitForResponse((r) => r.url().includes(`semaine=${studio.lundi}`));
  await page.getByRole("button", { name: /semaine précédente/i }).press("PageUp");
  expect((await lectureRetour).ok()).toBe(true);
  await expect(changements(page)).toBeVisible();
  await expect(cible.locator(`[data-seance="${studio.seances.aChoisir}"]`)).toBeVisible();
  await verifierAccessibilite(page, "grille à 1 280 px");
});

test("le menu au clavier et au clic droit permet une seule carte qui change d’heure et de salle", async ({ page }) => {
  const nouvelleSalle = 900001;
  await page.route("**/api/studio-planification/semaine?**", async (route) => {
    const reponse = await route.fetch();
    const corps = await reponse.json();
    const salle = corps.jeu.salles.find((s) => s.disponible);
    corps.jeu.salles.push({ ...salle, id_salle: nouvelleSalle, disponible: true, capacite: 60 });
    corps.libelles.salles[nouvelleSalle] = { nom: "Salle du parcours" };
    await route.fulfill({ response: reponse, json: corps });
  });
  await page.route("**/api/studio-planification/lots", (route) => route.fulfill({
    status: 200, json: { lot: "test", seances: [{}], enseignant: {} },
  }));
  const studio = await ouvrirStudio(page);
  const source = seanceStudio(page, studio.seances.aChoisir);
  await source.press("Shift+F10");
  const menu = page.getByRole("menu", { name: "Actions de la séance" });
  await expect(menu.getByRole("menuitem", { name: "Changer de salle" })).toBeVisible();
  await verifierAccessibilite(page, "menu à 1 280 px", "[role='menu']");
  await page.keyboard.press("Escape");
  await source.click({ button: "right" });
  await menu.getByRole("menuitem", { name: "Déplacer vers…" }).click();
  const fenetre = page.getByRole("dialog", { name: "Déplacer vers…" });
  await fenetre.getByLabel("Salle", { exact: true }).selectOption(String(nouvelleSalle));
  await fenetre.getByRole("radio", { name: /lundi.*10:45/i }).check();
  await verifierAccessibilite(page, "déplacement à 1 280 px", "dialog[open]");
  await fenetre.getByRole("button", { name: "Ajouter aux changements" }).click();
  await expect(changements(page)).toBeVisible();
  const envoi = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/studio-planification/lots"));
  await page.getByRole("button", { name: /Appliquer les changements/ }).click();
  const { cartes } = (await envoi).postDataJSON();
  expect(cartes).toHaveLength(1);
  expect(cartes[0]).toMatchObject({
    type: "deplacer", seance: { id: studio.seances.aChoisir },
    apres: { id_creneau: studio.creneaux.lundi[1], id_salle: nouvelleSalle },
  });
});

test("le menu et la fenêtre suivent le sens de lecture arabe", async ({ page }) => {
  const studio = await ouvrirStudio(page);
  await page.evaluate(() => localStorage.setItem("hp.lang", "ar"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await seanceStudio(page, studio.seances.aChoisir).press("ContextMenu");
  await page.getByRole("menuitem", { name: "نقل إلى…" }).click();
  const dialogue = page.getByRole("dialog", { name: "نقل إلى…" });
  await expect(dialogue).toHaveCSS("direction", "rtl");
  await verifierAccessibilite(page, "déplacement en arabe", "dialog[open]");
});

test.describe("au toucher", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

  test("deux touchers posent la séance depuis la liste à 390 px", async ({ page }) => {
    const studio = await ouvrirStudio(page);
    await expect(page.locator('[data-forme="liste"]')).toBeVisible();
    await seanceStudio(page, studio.seances.aChoisir).tap();
    const cible = caseStudio(page, studio.lundi, "10:45");
    await expect(cible).toHaveAttribute("data-verdict", "possible");
    await page.getByRole("button", { name: "Actions de la séance" }).tap();
    await verifierAccessibilite(page, "menu à 390 px", "[role='menu']");
    await page.getByRole("menuitem", { name: "Déplacer vers…" }).tap();
    const fenetre = page.getByRole("dialog", { name: "Déplacer vers…" });
    await expect(fenetre.getByRole("radio").first()).toBeVisible();
    await expect(fenetre).toHaveCSS("transition-duration", "0s");
    await verifierAccessibilite(page, "déplacement à 390 px", "dialog[open]");
    await fenetre.getByRole("button", { name: "Fermer" }).tap();
    await cible.tap();
    await expect(changements(page)).toBeVisible();
    await expect(grille(page).locator(`[data-case^="${studio.lundi}|10:45-"] [data-seance="${studio.seances.aChoisir}"]`)).toHaveCount(1);
    await verifierAccessibilite(page, "liste à 390 px");
  });
});

test.describe("sur tablette", () => {
  test.use({ hasTouch: true });

  test("le doigt peut aussi glisser dans la grille", async ({ page }) => {
    const studio = await ouvrirStudio(page);
    await expect(page.locator('[data-forme="grille"]')).toBeVisible();
    const source = seanceStudio(page, studio.seances.aChoisir);
    const cible = caseStudio(page, studio.lundi, "10:45");
    await source.scrollIntoViewIfNeeded();
    const cdp = await page.context().newCDPSession(page);
    const centre = async (element) => {
      const { x, y, width, height } = await element.boundingBox();
      return { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
    };
    const a = await centre(source);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [a] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: a.x + 12, y: a.y + 12 }] });
    await expect(cible).toHaveAttribute("data-verdict", "possible");
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [await centre(cible)] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(changements(page)).toBeVisible();
  });
});
