/**
 * Avis de stage (STA-03) : un avis ne paraît qu'avec l'accord de son auteur, et son retrait
 * s'annonce — « Annuler » remet le même avis en ligne.
 *  - L'étudiante ouvre « Donner mon avis », remplit l'entreprise et son texte, puis tente de
 *    publier sans cocher l'accord : le site refuse, et le serveur aussi (CONSENTEMENT_REQUIS).
 *  - Elle donne son accord et publie : l'avis paraît, anonyme (« prénom + initiale » seulement s'il
 *    l'a demandé), avec sa note écrite « 4 sur 5 ».
 *  - Son retrait le fait disparaître de la liste, et « Annuler » le remet en ligne.
 *
 * L'avis reste publié en fin de parcours ; la base est recréée à chaque passage (serveur.mjs).
 * UIX-03, vague 2 (page 7) : la liste des avis, avec l'avis publié, passe l'audit axe-core.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf, verifierAxe } = require("./outils.cjs");

test.setTimeout(120_000);

// Une entreprise unique : plusieurs avis peuvent cohabiter sur la première page (12 par page)
const entreprise = `Cabinet Parcours ${randomUUID().slice(0, 8)}`;
const texte = "Trois mois sur un projet de facturation, dans une équipe qui m’a laissé mener mes tâches de bout en bout.";

test("un avis ne paraît qu'avec l'accord de son auteur, et son retrait s'annule", async ({ page }) => {
  const { etudiants, motDePasse } = lireDonnees();
  await seConnecter(page, { email: etudiants[3].email, motDePasse, role: "etudiant" });
  await page.goto("/avis-stage");

  // 1. Sans accord, rien ne se publie : le site refuse avant d'appeler le serveur
  await page.getByRole("button", { name: "Donner mon avis", exact: true }).first().click();
  const panneau = page.getByRole("dialog");
  await panneau.getByLabel(/^Entreprise/).fill(entreprise);
  await panneau.getByLabel(/^Votre avis/).fill(texte);
  await panneau.getByRole("button", { name: "Publier mon avis", exact: true }).click();
  await expect(panneau.getByText("L’avis ne peut être publié sans votre accord.")).toBeVisible();

  // Le serveur refuse de la même façon, même si le site laissait passer — page.request porte la
  // session et son cookie CSRF ; la fixture `request`, elle, n'a aucun cookie.
  const sansAccord = await page.request.post("/api/avis-stage", {
    headers: await enTeteCsrf(page),
    data: { company_name: entreprise, description: texte, rating: 5, consent: false },
  });
  const motif = await sansAccord.text();
  expect(sansAccord.status(), `avis sans accord : ${motif}`).toBe(400);
  expect(motif).toContain("CONSENTEMENT_REQUIS");

  // 2. Avec son accord, l'avis paraît — anonyme, sauf demande contraire
  await panneau.getByRole("checkbox", { name: /accepte que cet avis soit publié/ }).check();
  await panneau.getByRole("checkbox", { name: "Stage rémunéré", exact: true }).check();
  await panneau.getByRole("combobox", { name: "Note" }).click();
  await page.getByRole("option", { name: "4 sur 5", exact: true }).click();
  await panneau.getByRole("button", { name: "Publier mon avis", exact: true }).click();
  await expect(page.getByText("Avis publié.")).toBeVisible();

  const carte = page.getByRole("button", { name: `Avis sur ${entreprise}, noté 4 sur 5` });
  await expect(carte).toBeVisible();
  await expect(carte.getByText("Stage rémunéré", { exact: true })).toBeVisible();
  await expect(carte.getByText("Anonyme", { exact: true })).toBeVisible();
  await verifierAxe(page);

  // 3. Le détail donne le texte entier, et le retrait part sans boîte de confirmation
  await carte.click();
  const detail = page.getByRole("dialog");
  await expect(detail.getByRole("heading", { name: entreprise, exact: true })).toBeVisible();
  await expect(detail.getByText(texte, { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "Retirer mon avis", exact: true }).click();
  await expect(page.getByText("Avis retiré.")).toBeVisible();
  await expect(carte).toHaveCount(0);

  // 4. « Annuler » le remet en ligne, tel quel
  await page.getByRole("button", { name: "Annuler", exact: true }).click();
  await expect(page.getByText("Avis remis en ligne.")).toBeVisible();
  await expect(page.getByRole("button", { name: `Avis sur ${entreprise}, noté 4 sur 5` })).toBeVisible();
});
