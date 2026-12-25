/**
 * Mon stage (STA-05, lot B) : déclaration, dépôt du rapport, reçu, fil, attestation papier.
 * Données fictives seulement. La convention signée reste en base, comme STA-02.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf, jourEcole, plusJours } = require("./outils.cjs");

test.setTimeout(120_000);

const entreprise = `Entreprise MonStage ${randomUUID().slice(0, 8)}`;
const PDF = Buffer.from("%PDF-1.4\nRapport fictif de stage\n");

async function verifierAxe(page) {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  await expect.poll(() => page.evaluate(async () => (await window.axe.run('[role="dialog"]', {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
  })).violations.map(({ id }) => id))).toEqual([]);
}

/** Un emplacement de remise : le titre Rapport ou Présentation, puis le bloc qui le porte. */
const emplacement = (fiche, titre) => fiche.getByRole("heading", { name: titre, exact: true }).locator("..");

test("l'étudiant dépose le rapport, relit le reçu, écrit au référent, et la scolarité atteste le papier", async ({ browser }) => {
  const { admin, enseignante, etudiants, motDePasse } = lireDonnees();
  const jour = await jourEcole();
  const carte = (page) => page.getByRole("listitem").filter({ hasText: entreprise });

  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[1].email, motDePasse, role: "etudiant" });
  const creation = await etu.request.post("/api/conventions-stage", {
    headers: await enTeteCsrf(etu),
    data: {
      entreprise, ville: "Rabat", poste: "Développeuse",
      missions: "Maintenance d'une plateforme fictive de planning, de l'API aux tests.",
      date_debut: plusJours(jour, -5), date_fin: plusJours(jour, 20),
      tuteur: { nom: "Nadia Alaoui", fonction: "Responsable technique" },
    },
  });
  expect(creation.status(), await creation.text()).toBe(201);
  const { id } = await creation.json();

  await etu.goto("/conventions-stage");
  await carte(etu).getByRole("link", { name: "Ouvrir Mon stage", exact: true }).click();
  const fiche = etu.getByRole("dialog");
  await expect(fiche.getByRole("heading", { name: "Mon stage", exact: true })).toBeVisible();
  await expect(fiche.getByText("Le suivi, les échanges et les dépôts s’ouvrent une fois la convention signée.")).toBeVisible();
  await expect(fiche.getByText("Référent de l’école :", { exact: false })).toHaveCount(0);
  await fiche.getByRole("button", { name: "Fermer", exact: true }).click();

  expect((await etu.request.post(`/api/conventions-stage/${id}/depot`, { headers: await enTeteCsrf(etu) })).ok()).toBeTruthy();
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  expect((await adm.request.post(`/api/conventions-stage/${id}/signature`, { headers: await enTeteCsrf(adm) })).ok()).toBeTruthy();
  const profs = await adm.request.get("/api/enseignants?limit=100");
  const referent = (await profs.json()).data.find((e) => e.user.email === enseignante.email);
  expect(referent, "l'enseignante des parcours figure dans la liste").toBeTruthy();
  expect((await adm.request.post(`/api/conventions-stage/${id}/referent`, {
    headers: await enTeteCsrf(adm), data: { referent_id_user: referent.id_user },
  })).ok()).toBeTruthy();

  await etu.reload();
  await carte(etu).getByRole("link", { name: "Ouvrir Mon stage", exact: true }).click();
  await expect(fiche.getByText("Référent de l’école :", { exact: false })).toBeVisible();
  await expect(fiche.getByRole("link", { name: enseignante.email, exact: true })).toHaveAttribute("href", `mailto:${enseignante.email}`);
  await verifierAxe(etu);
  await fiche.getByRole("tab", { name: "Dépôts", exact: true }).click();
  const rapport = emplacement(fiche, "Rapport");
  await expect(rapport.getByText("Rapport", { exact: true })).toBeVisible();
  await rapport.getByRole("button", { name: "Choisir le fichier", exact: true }).click();
  await rapport.locator('input[type="file"]').setInputFiles({ name: "Rapport.pdf", mimeType: "application/pdf", buffer: PDF });
  await expect(rapport.getByText(/Rapport\.pdf/)).toBeVisible();
  await rapport.getByRole("button", { name: "Déposer le fichier", exact: true }).click();
  await expect(rapport.getByText("Rendu", { exact: true })).toBeVisible();
  await expect(rapport.getByText(/Rapport\.pdf/)).toBeVisible();
  await verifierAxe(etu);

  await fiche.getByRole("tab", { name: "Échanges", exact: true }).click();
  await fiche.getByRole("textbox", { name: "Message", exact: true }).fill("Voici le point de mi-parcours fictif.");
  await fiche.getByRole("button", { name: "Envoyer le message", exact: true }).click();
  await expect(fiche.getByText("Voici le point de mi-parcours fictif.")).toBeVisible();

  await adm.goto("/conventions-stage");
  await adm.getByRole("textbox", { name: "Rechercher une entreprise, un poste ou une ville" }).fill(entreprise);
  await carte(adm).getByRole("link", { name: "Ouvrir Mon stage", exact: true }).click();
  const ficheAdmin = adm.getByRole("dialog");
  await ficheAdmin.getByRole("tab", { name: "Dépôts", exact: true }).click();
  // Le rapport est déjà rendu par fichier : le papier ne reste offert que sur la présentation.
  const presentation = emplacement(ficheAdmin, "Présentation");
  await presentation.getByLabel("Date effective de remise").fill(jour);
  await presentation.getByRole("button", { name: "Attester la remise papier", exact: true }).click();
  await expect(presentation.getByText("Remise papier attestée.", { exact: true })).toBeVisible();
});
