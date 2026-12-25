/**
 * Fiche partagée d'une offre de stage (STA-01) : /offres-stage/p/<jeton> se lit sans compte, et
 * une offre fermée ne s'y lit plus.
 *  - L'administration publie une offre ; son jeton de partage est distinct de l'identifiant.
 *  - Un visiteur sans compte ouvre le lien : titre, entreprise, ville, texte et moyen de postuler,
 *    et aucune action de gestion.
 *  - L'offre fermée, le même lien ne dit plus rien : le serveur répond 404 et la page l'annonce.
 *
 * L'offre est supprimée en fin de parcours : la base est recréée à chaque passage (serveur.mjs),
 * mais un rejeu local sur la même base ne doit pas laisser d'offre derrière lui.
 * UIX-03, vague 2 (page 5) : la fiche publique passe l'audit axe-core, ouverte puis fermée. Une page
 * sans compte n'a pas la mise en page de l'application, donc pas de `main` : l'audit porte sur `body`.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

// Deux contextes : l'administration qui publie, puis un visiteur sans compte
test.setTimeout(120_000);

const titre = `Stage partagé ${randomUUID().slice(0, 8)}`;
const description = "Six mois au service informatique : inventaire du parc, support aux utilisateurs et petite automatisation des comptes rendus.";

test("une offre partagée se lit sans compte, et une offre fermée ne s'y lit plus", async ({ browser }) => {
  const { admin, motDePasse } = lireDonnees();

  // 1. L'administration publie l'offre
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  await adm.goto("/offres-stage");
  await adm.getByRole("button", { name: "Nouvelle offre", exact: true }).first().click();
  await adm.getByLabel(/^Titre de l’offre/).fill(titre);
  await adm.getByLabel(/^Entreprise/).fill("Atelier Numérique");
  await adm.getByLabel(/^Ville/).fill("Tanger");
  await adm.getByLabel(/^Description/).fill(description);
  await adm.getByLabel("Lien de candidature").fill("https://exemple.test/stage-partage");
  await adm.getByRole("button", { name: "Enregistrer et publier", exact: true }).click();
  await expect(adm.getByText("Offre publiée.")).toBeVisible();
  await adm.getByPlaceholder("Rechercher un titre, une entreprise, une ville").fill(titre);
  await expect(adm.getByText("Publiée", { exact: true })).toBeVisible();

  // Le jeton vient du serveur : le lien de partage ne porte jamais l'identifiant numérique
  const liste = await adm.request.get("/api/offres-stage");
  const corps = await liste.json();
  const offre = (corps.data ?? []).find((une) => une.titre === titre);
  expect(offre?.id, `offre « ${titre} » dans la liste`).toBeTruthy();
  expect(offre?.jeton_partage, "jeton de partage").toMatch(/^[0-9a-f]{32}$/);

  // 2. Un visiteur sans compte lit la fiche : rien à gérer, tout à postuler
  const visiteur = await browser.newContext({ baseURL: new URL(adm.url()).origin });
  const fiche = await visiteur.newPage();
  await fiche.goto(`/offres-stage/p/${offre.jeton_partage}`);
  await expect(fiche.getByRole("heading", { name: titre, exact: true })).toBeVisible();
  await expect(fiche.getByText("Atelier Numérique · Tanger", { exact: true })).toBeVisible();
  await expect(fiche.getByText(description, { exact: true })).toBeVisible();
  await expect(fiche.getByText(/Offre partagée par/)).toBeVisible();
  await expect(fiche.getByRole("link", { name: "Postuler", exact: true })).toHaveAttribute("href", "https://exemple.test/stage-partage");
  // Aucune action de gestion ne suit le lien : le jeton ne donne que la lecture
  await expect(fiche.getByRole("button", { name: "Fermer l'offre" })).toHaveCount(0);
  await expect(fiche.getByRole("button", { name: "Modifier l'offre" })).toHaveCount(0);
  await verifierAxe(fiche, "body");

  // 3. Fermée, l'offre ne se lit plus par son jeton — et la page le dit sans détour
  await adm.getByRole("button", { name: "Fermer l'offre", exact: true }).first().click();
  await expect(adm.getByText("Offre fermée.")).toBeVisible();
  await fiche.reload();
  await expect(fiche.getByText("Cette offre n'existe pas ou n'est plus disponible.")).toBeVisible();
  await expect(fiche.getByRole("heading", { name: titre, exact: true })).toHaveCount(0);
  await verifierAxe(fiche, "body");

  // 4. L'administration supprime l'offre close, et la base reste comme avant le parcours
  await adm.getByRole("button", { name: "Supprimer", exact: true }).first().click();
  await adm.getByRole("dialog").getByRole("button", { name: "Supprimer", exact: true }).click();
  await expect(adm.getByText("Offre supprimée.")).toBeVisible();
  await visiteur.close();
});
