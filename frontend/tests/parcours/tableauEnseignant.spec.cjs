/**
 * UIX-03 : le tableau de l'enseignant, ouvert sur le jeu d'essai, audité par axe-core sur `main`.
 * Données fictives seulement.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test("tableau de l'enseignant : aucune violation WCAG A/AA sur main", async ({ page }) => {
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await expect(page).toHaveURL(/\/dashboard\/enseignant$/);
  await expect(page.getByRole("heading", { name: "Mes séances", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("main .MuiSkeleton-root")).toHaveCount(0, { timeout: 20_000 });
  await verifierAxe(page);
});
