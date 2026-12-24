/**
 * UIX-03 : le tableau de l'étudiant, ouvert sur le jeu d'essai, audité par axe-core sur `main`.
 * Données fictives seulement.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test("tableau de l'étudiant : aucune violation WCAG A/AA sur main", async ({ page }) => {
  const { etudiants, motDePasse } = lireDonnees();
  await seConnecter(page, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await expect(page).toHaveURL(/\/dashboard\/etudiant$/);
  await expect(page.getByRole("heading", { name: /Mes séances/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("main .MuiSkeleton-root")).toHaveCount(0, { timeout: 20_000 });
  await verifierAxe(page);
});
