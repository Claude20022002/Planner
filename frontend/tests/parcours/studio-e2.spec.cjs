/**
 * Parcours du studio de planification en lecture (EDT-09 E2, plan de travail § 4 pas 7 et § 8). Données :
 * donneesStudio.mjs (filière « executive » à part, semaine dans quatre semaines). On ouvre la semaine d'un groupe,
 * on choisit une séance au clavier, à la souris et au toucher ; chaque case dit son verdict (icône et mot) ; une case
 * impossible donne sa raison sans souris ; quatre états ; arabe en droite à gauche ; liste sous 700 px ; la direction
 * lit sans commande d'écriture ; axe-core à 1 280 et 390 px. Les mesures (profil lent) ne tournent qu'avec
 * STUDIO_MESURES=1, sans seuil (décision du chef du 23 déc.) : voir studio-e2-mesures.cjs.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");
const { mesurerStudio } = require("./studio-e2-mesures.cjs");

test.describe.configure({ timeout: 120_000 });

const ROUTE = "**/api/studio-planification/semaine**";
const adresse = ({ id, semaine }) => `/planification/studio?vue=groupe${id ? `&id=${id}` : ""}&semaine=${semaine}`;

const verifierAccessibilite = async (page, contexte) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    const { violations } = await window.axe.run("main", { runOnly: { type: "tag", values: tags } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  });
  expect(violations, `Violations WCAG A/AA : ${contexte}`).toEqual([]);
};

const ouvrir = async (page, compte, { id, semaine } = {}) => {
  const { motDePasse, studio } = lireDonnees();
  await seConnecter(page, { email: (compte ?? studio.planificateur).email, motDePasse, role: "enseignant" });
  await page.goto(adresse({ id: id === undefined ? studio.groupe.id : id, semaine: semaine ?? studio.lundi }));
  return studio;
};

const barre = (page) => page.getByRole("status");
const grille = (page) => page.getByRole("grid");
const focus = (page) => page.locator(":focus");

// 1 440 px : à 1 280 px, avec le menu et le volet Changements d'E3b, la zone de la grille fait moins de 700 px
// (seuil de la vision, § 3.14) et la semaine passe en liste. Limite connue d'E3b, reprise par la mise en page d'E4.
test("planificateur, au clavier : un seul arrêt, verdict de chaque case, raison sans souris (1 440 px)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const studio = await ouvrir(page);
  await expect(barre(page)).toContainText("séances : 2", { timeout: 20_000 });
  await expect(page.locator("[data-forme]")).toHaveAttribute("data-forme", "grille");
  await expect(grille(page).locator('[tabindex="0"]')).toHaveCount(1);
  await verifierAccessibilite(page, "semaine ouverte");

  // Entrée choisit la séance : le focus passe à sa case, qui se dit « Créneau actuel »
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().focus();
  await page.keyboard.press("Enter");
  await expect(focus(page)).toHaveAttribute("role", "gridcell");
  await expect(barre(page)).toContainText("Créneau actuel");
  await expect(grille(page).locator('[tabindex="0"]')).toHaveCount(1);

  // Mardi, même créneau : impossible, avec la raison et la ressource ; Entrée ouvre le détail
  await page.keyboard.press("ArrowRight");
  await expect(barre(page)).toContainText("Impossible");
  await expect(barre(page)).toContainText(" · ");
  await verifierAccessibilite(page, "séance choisie, bulle ouverte");
  await page.keyboard.press("Enter");
  const detail = page.getByRole("dialog");
  await expect(detail).toContainText("Bloque le créneau");
  await expect(detail).toContainText("Que faire");
  await page.keyboard.press("Escape");
  await expect(detail).toBeHidden();
  await expect(focus(page)).toHaveAttribute("role", "gridcell");

  // Mercredi : possible, mais (vœu de l'enseignante) ; en dessous : libre
  await page.keyboard.press("ArrowRight");
  await expect(barre(page)).toContainText("Possible, mais");
  await page.keyboard.press("ArrowDown");
  await expect(barre(page)).toContainText("Libre");

  // Échap rend le focus à la séance
  await page.keyboard.press("Escape");
  await expect(focus(page)).toHaveAttribute("role", "button");
  await expect(grille(page).getByText("Impossible")).toHaveCount(0);
});

test("planificateur, à la souris : chaque case montre son verdict en icône et en mot", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const studio = await ouvrir(page);
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().click();
  await expect(grille(page).getByText("Impossible")).toHaveCount(1, { timeout: 10_000 });
  await expect(grille(page).getByText("Possible, mais")).toHaveCount(1);
  await expect(grille(page).getByText("Créneau actuel")).toHaveCount(1);
  await expect(grille(page).getByText("Libre").first()).toBeVisible();
  await expect(grille(page).getByText("Vérification…")).toHaveCount(0);
});

test.describe("téléphone (390 px, toucher)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("la semaine en liste : un jour après l'autre, toucher choisit, flèches haut et bas", async ({ page }) => {
    const studio = await ouvrir(page);
    await expect(barre(page)).toContainText("séances : 2", { timeout: 20_000 });
    await expect(page.locator("[data-forme]")).toHaveAttribute("data-forme", "liste");
    await expect(grille(page).getByRole("columnheader")).toHaveCount(0);
    // Trois jours, deux créneaux chacun : un titre par jour, puis une ligne par créneau
    await expect(grille(page).getByRole("row")).toHaveCount(9);
    const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(largeur, "aucun défilement de côté").toBeLessThanOrEqual(390);
    await verifierAccessibilite(page, "liste à 390 px");

    await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().tap();
    await expect(grille(page).getByText("Impossible")).toHaveCount(1, { timeout: 10_000 });
    await verifierAccessibilite(page, "liste à 390 px, séance choisie");

    // Au clavier dans la liste : lundi 9 h (actuel), lundi 10 h 45, mardi 9 h (impossible)
    await grille(page).locator('[role="gridcell"][tabindex="0"]').focus();
    await page.keyboard.press("ArrowDown");
    await expect(barre(page)).toContainText("Libre");
    await page.keyboard.press("ArrowDown");
    await expect(barre(page)).toContainText("Impossible");
  });
});

// 1 440 px, pour la même raison : en liste, la flèche gauche ne change pas de jour
test("arabe : page de droite à gauche, la flèche gauche va au jour suivant", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => localStorage.setItem("hp.lang", "ar"));
  const studio = await ouvrir(page);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(grille(page)).toBeVisible({ timeout: 20_000 });
  await grille(page).getByRole("button", { name: new RegExp(studio.cours) }).first().focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowLeft");
  await expect(barre(page)).toContainText("غير ممكن");
  // Le lundi est la première colonne, donc à droite
  const [lundi, mardi] = await grille(page).getByRole("columnheader").evaluateAll((n) => n.slice(1, 3).map((e) => e.getBoundingClientRect().x));
  expect(lundi).toBeGreaterThan(mardi);
  // Les heures ne s'inversent pas (RI-59) : 09:00 reste à gauche de 10:30
  const heures = grille(page).getByRole("rowheader").first().locator('[dir="ltr"]');
  await expect(heures).toHaveText("09:00 – 10:30");
  await testInfo.attach("studio-rtl", { body: await page.screenshot(), contentType: "image/png" });
  await verifierAccessibilite(page, "arabe");
});

test("quatre états : première utilisation, vide, introuvable, erreur puis « Réessayer »", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const studio = await ouvrir(page, null, { id: null });
  await expect(page.getByText("Choisissez un groupe pour voir sa semaine.")).toBeVisible({ timeout: 20_000 });

  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.vide }));
  await expect(page.getByText("Aucune séance cette semaine.")).toBeVisible({ timeout: 20_000 });
  await expect(barre(page)).toContainText("séances : 0");

  await page.goto(adresse({ id: 99_999_999, semaine: studio.lundi }));
  await expect(page.getByRole("alert")).toContainText("n’est pas dans votre portée", { timeout: 20_000 });
  await expect(barre(page)).toContainText("n’est pas dans votre portée");

  // Toutes les lectures échouent jusqu'à « Réessayer » (le mode strict de React lit deux fois en développement)
  let enPanne = true;
  await page.route(ROUTE, (route) => (enPanne ? route.fulfill({ status: 500, body: "{}" }) : route.continue()));
  await page.goto(adresse({ id: studio.groupe.id, semaine: studio.lundi }));
  await expect(page.getByRole("alert")).toContainText("La semaine n’a pas pu être lue.", { timeout: 20_000 });
  enPanne = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(grille(page)).toBeVisible({ timeout: 20_000 });
});

test("direction : la semaine se lit, sans aucune commande d'écriture", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { studio } = lireDonnees();
  await ouvrir(page, studio.direction);
  await expect(grille(page)).toBeVisible({ timeout: 20_000 });
  const ecriture = /Enregistrer|Appliquer|Publier|Déplacer|Supprimer|Générer|Valider|Verrouiller|Annuler/;
  await expect(page.getByRole("main").getByRole("button", { name: ecriture })).toHaveCount(0);
});

test("mesures au profil lent (STUDIO_MESURES=1)", async ({ page }, testInfo) => {
  test.skip(process.env.STUDIO_MESURES !== "1", "mesures locales seulement (décision du chef du 23 déc.)");
  test.setTimeout(600_000);
  const studio = await ouvrir(page);
  await expect(grille(page)).toBeVisible({ timeout: 60_000 });
  const api = `/api/studio-planification/semaine?vue=groupe&id=${studio.groupe.id}&semaine=${studio.lundi}`;
  const mesures = await mesurerStudio(page, { api });
  await testInfo.attach("mesures-studio", { body: JSON.stringify(mesures, null, 2), contentType: "application/json" });
  console.log(`Mesures du studio : ${JSON.stringify(mesures)}`);
});
