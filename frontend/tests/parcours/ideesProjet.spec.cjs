/**
 * Idées de projet (STA-03) : une idée proposée par un étudiant se retrouve dans la liste, la
 * recherche la retrouve, et son retrait s'annonce — « Annuler » la remet en ligne.
 *  - L'étudiant propose une idée : titre, texte et durée ; l'origine « étudiante » reste écrite.
 *  - La recherche porte sur le titre et vide les autres idées.
 *  - Son retrait la fait disparaître, et « Annuler » la remet en ligne.
 *  - Le panneau de l'IA dit ce qui part — la filière, le niveau, les centres d'intérêt — et rien d'autre.
 *
 * L'idée reste publiée en fin de parcours ; la base est recréée à chaque passage (serveur.mjs).
 * UIX-03, vague 2 (page 9) : la liste, avec l'idée trouvée, passe l'audit axe-core.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test.setTimeout(120_000);

// Un titre unique : la recherche isole cette idée des autres, et les listes paginent 12 par page
const titre = `Navette de campus ${randomUUID().slice(0, 8)}`;
const resume = "Une application qui regroupe les horaires de navette et prévient quand le bus approche du campus.";

test("une idée proposée se retrouve dans la liste, et son retrait s'annule", async ({ page }) => {
  const { etudiants, motDePasse } = lireDonnees();
  await seConnecter(page, { email: etudiants[4].email, motDePasse, role: "etudiant" });
  await page.goto("/idees-projet");

  // 1. Proposition de l'idée, par l'unique action pleine de l'écran
  await page.getByRole("button", { name: "Proposer une idée", exact: true }).first().click();
  const panneau = page.getByRole("dialog");
  await panneau.getByLabel(/^Titre/).fill(titre);
  await panneau.getByLabel(/^Description/).fill(resume);
  await panneau.getByLabel(/^Durée estimée/).fill("6");
  await panneau.getByRole("button", { name: "Proposer mon idée", exact: true }).click();
  await expect(page.getByText("Idée publiée.")).toBeVisible();

  // 2. La recherche la retrouve, avec ses repères écrits — pas seulement des pastilles de couleur
  const recherche = page.getByRole("searchbox", { name: "Rechercher une idée" });
  await recherche.fill(titre);
  await recherche.press("Enter");
  const carte = page.getByRole("button", { name: `Idée : ${titre}` });
  await expect(carte).toBeVisible();
  await expect(carte.getByText("6 semaines", { exact: true })).toBeVisible();
  await expect(carte.getByText("Intermédiaire", { exact: true })).toBeVisible();
  await expect(carte.getByText("Proposée par un étudiant", { exact: true })).toBeVisible();
  await verifierAxe(page);

  // 3. Le détail donne le texte entier, et le retrait part sans boîte de confirmation
  await carte.click();
  const detail = page.getByRole("dialog");
  await expect(detail.getByRole("heading", { name: titre, exact: true })).toBeVisible();
  await expect(detail.getByText(resume, { exact: true })).toBeVisible();
  await detail.getByRole("button", { name: "Retirer mon idée", exact: true }).click();
  await expect(page.getByText("Idée retirée.")).toBeVisible();
  await expect(carte).toHaveCount(0);
  await expect(page.getByText("Aucune idée ne porte ce mot. Effacez la recherche.")).toBeVisible();

  // 4. « Annuler » la remet en ligne, telle quelle
  await page.getByRole("button", { name: "Annuler", exact: true }).click();
  await expect(page.getByText("Idée remise en ligne.")).toBeVisible();
  await expect(page.getByRole("button", { name: `Idée : ${titre}` })).toBeVisible();

  // 5. L'IA reste secondaire, et son panneau écrit ce qui part : rien d'identifiant
  await page.getByRole("button", { name: "Trois idées par l’IA", exact: true }).click();
  const ia = page.getByRole("dialog");
  await expect(
    ia.getByText("Rien d’identifiant ne part : la filière, le niveau et vos centres d’intérêt, et rien d’autre."),
  ).toBeVisible();
  await expect(ia.getByText("3 demandes restantes aujourd’hui", { exact: true })).toBeVisible();
  await ia.getByRole("button", { name: "Fermer", exact: true }).click();
});
