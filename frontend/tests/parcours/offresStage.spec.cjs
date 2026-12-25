/**
 * Offres de stage (STA-01, espace Carrière) : de la publication à la fermeture.
 *  - L'administration écrit une offre et la publie d'un geste (« Enregistrer et publier »).
 *  - L'étudiant la voit, avec son moyen de postuler, et sans aucune action de gestion.
 *  - Fermée, elle disparaît de la liste de l'étudiant ; l'administration peut alors la supprimer.
 *
 * L'offre est supprimée en fin de parcours : la base est recréée à chaque passage (serveur.mjs),
 * mais un rejeu local sur la même base ne doit pas laisser d'offre derrière lui.
 * UIX-03, vague 2 (page 5) : la liste passe l'audit axe-core, côté administration et côté étudiant.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

// Trois connexions à la suite
test.setTimeout(120_000);

const titre = `Alternance données ${randomUUID().slice(0, 8)}`;

test("une offre publiée par l'administration se voit chez l'étudiante, et fermée elle disparaît", async ({ browser }) => {
  const { admin, etudiants, motDePasse } = lireDonnees();
  const offre = (page) => page.getByText(titre, { exact: true });

  // 1. L'administration écrit l'offre et la publie
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  await adm.goto("/offres-stage");
  await adm.getByRole("button", { name: "Nouvelle offre", exact: true }).first().click();

  // Les libellés des champs obligatoires portent leur astérisque dans le texte du label
  await adm.getByLabel(/^Titre de l’offre/).fill(titre);
  await adm.getByLabel(/^Entreprise/).fill("Données & Cie");
  await adm.getByLabel(/^Ville/).fill("Rabat");
  await adm.getByLabel(/^Description/).fill("Deux ans en alternance : pipelines de données, tableaux de bord et qualité des sources.");
  await adm.getByLabel("Lien de candidature").fill("https://exemple.test/alternance-donnees");
  await adm.getByRole("button", { name: "Enregistrer et publier", exact: true }).click();

  await expect(adm.getByText("Offre publiée.")).toBeVisible();
  // La liste ne garde que cette offre : les badges et les boutons sont alors sans ambiguïté
  await adm.getByPlaceholder("Rechercher un titre, une entreprise, une ville").fill(titre);
  await expect(adm.getByText("Publiée", { exact: true })).toBeVisible();
  await verifierAxe(adm);

  // 2. L'étudiante la voit et peut postuler ; rien de la gestion ne lui est offert
  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await etu.goto("/offres-stage");
  await etu.getByPlaceholder("Rechercher un titre, une entreprise, une ville").fill(titre);
  await expect(offre(etu)).toBeVisible();
  await expect(etu.getByRole("link", { name: "Postuler", exact: true })).toHaveAttribute("href", "https://exemple.test/alternance-donnees");
  await expect(etu.getByRole("button", { name: "Fermer l'offre" })).toHaveCount(0);
  await expect(etu.getByRole("button", { name: "Modifier l'offre" })).toHaveCount(0);
  // Pas de badge de statut chez l'étudiant : il ne voit que des offres publiées
  await expect(etu.getByText("Publiée", { exact: true })).toHaveCount(0);
  await verifierAxe(etu);

  // 3. Fermée, l'offre quitte la liste de l'étudiante
  await adm.getByRole("button", { name: "Fermer l'offre", exact: true }).first().click();
  await expect(adm.getByText("Offre fermée.")).toBeVisible();
  await expect(adm.getByText("Fermée", { exact: true })).toBeVisible();
  await etu.reload();
  await expect(offre(etu)).toHaveCount(0);

  // 4. L'administration supprime l'offre close, et la base reste comme avant le parcours
  await adm.getByRole("button", { name: "Supprimer", exact: true }).first().click();
  await adm.getByRole("dialog").getByRole("button", { name: "Supprimer", exact: true }).click();
  await expect(adm.getByText("Offre supprimée.")).toBeVisible();
  await expect(offre(adm)).toHaveCount(0);
});
