/**
 * Annuaire des anciens (STA-04) : une fiche ne paraît qu'avec l'accord de la personne, et elle
 * disparaît dès qu'elle le retire.
 *  - L'étudiante remplit sa fiche et donne son accord daté : elle paraît dans l'annuaire, sous
 *    « prénom + initiale », sans aucune coordonnée.
 *  - Elle retire sa fiche : elle quitte l'annuaire immédiatement.
 *  - Revenue sur sa fiche, elle tente d'enregistrer sans redonner son accord : le site refuse,
 *    et le serveur aussi (CONSENTEMENT_REQUIS), car un accord ne se déduit pas d'une déclaration
 *    antérieure.
 *
 * La fiche reste retirée en fin de parcours — c'est son état normal après un retrait — et la base
 * est recréée à chaque passage (serveur.mjs).
 * UIX-03, vague 2 (page 8) : « Ma fiche » et l'annuaire passent l'audit axe-core.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test.setTimeout(120_000);

const entreprise = `Atelier Parcours ${randomUUID().slice(0, 8)}`;
const consentement = /accepte que cette fiche paraisse/;

test("une fiche d'ancien ne paraît qu'avec l'accord, et le retrait la fait disparaître", async ({ page }) => {
  const { etudiants, motDePasse } = lireDonnees();
  const [prenom, nom] = [etudiants[2].prenom, etudiants[2].nom];
  // « prénom + initiale » : ce que l'annuaire montre par défaut (shared/anciens.js)
  const affiche = `${prenom} ${nom.slice(0, 1).toUpperCase()}.`;

  await seConnecter(page, { email: etudiants[2].email, motDePasse, role: "etudiant" });

  // 1. Pas encore de fiche : elle la remplit et donne son accord
  await page.goto("/anciens/ma-fiche");
  await expect(page.getByText("Vous n’avez pas encore de fiche.")).toBeVisible();
  await verifierAxe(page);
  await page.getByLabel("Entreprise (facultatif)").fill(entreprise);
  await page.getByLabel("Ville (facultatif)").fill("Tanger");
  await page.getByLabel("Présentation").fill("Je travaille sur les systèmes d'information et je forme les nouvelles recrues.");
  await page.getByRole("checkbox", { name: consentement }).check();
  await page.getByRole("button", { name: "Enregistrer ma fiche", exact: true }).click();
  await expect(page.getByText("Fiche enregistrée.")).toBeVisible();

  // 2. Elle paraît dans l'annuaire, sous la forme courte et sans coordonnée
  await page.goto("/anciens");
  await page.getByLabel(/Rechercher une entreprise/).fill(entreprise);
  await page.getByRole("button", { name: "Filtrer", exact: true }).click();
  const fiche = page.getByRole("article", { name: new RegExp(`Fiche de ${affiche}`) });
  await expect(fiche).toBeVisible();
  await expect(fiche.getByRole("heading", { name: affiche, exact: true })).toBeVisible();
  await expect(fiche.getByText("En poste", { exact: true })).toBeVisible();
  await expect(fiche.getByText(entreprise)).toBeVisible();
  await verifierAxe(page);
  // Ni courriel ni nom complet dans la liste publique (l'en-tête, lui, montre le compte connecté)
  const liste = page.getByRole("list", { name: "Anciens élèves" });
  await expect(liste.getByText(etudiants[2].email)).toHaveCount(0);
  await expect(liste.getByText(`${prenom} ${nom}`, { exact: true })).toHaveCount(0);

  // 3. Le retrait la sort de l'annuaire sur-le-champ
  await page.goto("/anciens/ma-fiche");
  await page.getByRole("button", { name: "Retirer ma fiche", exact: true }).click();
  await expect(page.getByText("Fiche retirée.")).toBeVisible();
  await expect(page.getByText(/Votre fiche est retirée/)).toBeVisible();
  await page.goto("/anciens");
  await page.getByLabel(/Rechercher une entreprise/).fill(entreprise);
  await page.getByRole("button", { name: "Filtrer", exact: true }).click();
  await expect(page.getByText("Aucune fiche ne correspond à ces filtres.")).toBeVisible();
  await expect(page.getByText(entreprise)).toHaveCount(0);

  // 4. Sans nouvel accord, rien ne se republie — le site le dit avant d'appeler le serveur
  await page.goto("/anciens/ma-fiche");
  await page.getByLabel("Entreprise (facultatif)").fill(entreprise);
  await page.getByLabel("Présentation").fill("Je travaille sur les systèmes d'information et je forme les nouvelles recrues.");
  await page.getByRole("button", { name: "Enregistrer ma fiche", exact: true }).click();
  await expect(page.getByText("La fiche ne peut paraître sans votre accord.")).toBeVisible();
});
