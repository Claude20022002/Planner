/**
 * UIX-03, vague 1 (page 3) : l'emploi du temps de l'administration, ouvert sur le jeu d'essai, audité
 * par axe-core sur `main`. La page choisit d'elle-même un groupe qui a des séances.
 * Données fictives seulement.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test("emploi du temps de l'administration : aucune violation WCAG A/AA sur main", async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  await page.goto("/gestion/emplois-du-temps");
  await expect(page.getByRole("button", { name: "Par groupe", pressed: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("combobox", { name: "Groupe" })).not.toHaveValue("", { timeout: 20_000 });
  await expect(page.locator("main .MuiSkeleton-root")).toHaveCount(0, { timeout: 20_000 });
  await verifierAxe(page);
});
