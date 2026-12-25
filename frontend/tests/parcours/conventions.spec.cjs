/**
 * Conventions de stage (STA-02, lot 1) : le parcours complet d'un contrat tripartite.
 *  - L'étudiante écrit sa convention, tuteur compris, et la dépose. Déposée, elle attend la revue :
 *    l'écran ne propose plus ni correction ni suppression.
 *  - L'administration la retrouve par son entreprise et la signe.
 *  - De retour chez l'étudiante, la convention est signée et ne s'offre plus à aucune action ; le
 *    serveur le garantit aussi, la correction d'une signée répond 409 (CONVENTION_SIGNEE).
 *
 * La convention signée reste en base : c'est la règle du module, une signée ne se supprime pas. La
 * base des parcours est recréée à chaque passage (serveur.mjs), et le nom d'entreprise porte un
 * suffixe tiré au sort pour qu'un --repeat-each ne mélange pas deux passages.
 * UIX-03, vague 2 (complément) : la page passe l'audit axe-core côté étudiante et côté
 * administration, convention déposée ; monStage n'auditait que la fenêtre de déclaration.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf, verifierAxe } = require("./outils.cjs");

// Trois connexions à la suite
test.setTimeout(120_000);

const entreprise = `Entreprise Parcours ${randomUUID().slice(0, 8)}`;

test("une convention écrite par l'étudiante est déposée, signée, et ne se modifie plus", async ({ browser }) => {
  const { admin, etudiants, motDePasse } = lireDonnees();
  // La carte se retrouve par son entreprise : son libellé d'action, lui, change avec le statut
  const carte = (page) => page.getByRole("listitem").filter({ hasText: entreprise });

  // 1. L'étudiante écrit sa convention
  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[1].email, motDePasse, role: "etudiant" });
  await etu.goto("/conventions-stage");
  // En-tête et état vide portent le même bouton
  await etu.getByRole("button", { name: "Nouvelle convention", exact: true }).first().click();

  await etu.getByRole("textbox", { name: "Entreprise", exact: true }).fill(entreprise);
  await etu.getByRole("textbox", { name: "Poste", exact: true }).fill("Développeuse web");
  await etu.getByRole("textbox", { name: "Ville", exact: true }).fill("Casablanca");
  await etu
    .getByRole("textbox", { name: "Missions confiées", exact: true })
    .fill("Intégrer les écrans du portail et écrire leurs tests d'acceptation.");
  await etu.getByLabel("Début du stage").fill("2027-02-01");
  await etu.getByLabel("Fin du stage").fill("2027-05-31");
  await etu.getByRole("textbox", { name: "Nom du tuteur", exact: true }).fill("Nadia Oulad");
  await etu.getByRole("textbox", { name: "Fonction", exact: true }).fill("Responsable technique");
  await etu.getByRole("textbox", { name: "Courriel", exact: true }).fill("nadia.oulad@exemple.test");
  await etu.getByRole("button", { name: "Enregistrer", exact: true }).click();

  await expect(etu.getByText("Convention créée.")).toBeVisible();
  await expect(carte(etu).getByText("Brouillon", { exact: true })).toBeVisible();
  await expect(carte(etu).getByText("Nadia Oulad", { exact: false })).toBeVisible();

  // 2. Elle la dépose : c'est le geste qui ouvre la revue
  await carte(etu).getByRole("button", { name: "Déposer", exact: true }).click();
  await expect(etu.getByText("Convention déposée pour signature.")).toBeVisible();
  await expect(carte(etu).getByText("Déposée", { exact: true })).toBeVisible();
  // Déposée, elle attend : plus de correction, plus de suppression
  await expect(carte(etu).getByRole("button", { name: "Modifier" })).toHaveCount(0);
  await expect(carte(etu).getByRole("button", { name: "Supprimer" })).toHaveCount(0);
  await verifierAxe(etu);

  // 3. L'administration la retrouve et la signe
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  await adm.goto("/conventions-stage");
  await adm.getByRole("textbox", { name: "Rechercher une entreprise, un poste ou une ville" }).fill(entreprise);
  await expect(carte(adm).getByText("Déposée", { exact: true })).toBeVisible();
  // L'administration voit à qui est la convention : c'est ce qui la distingue dans sa liste
  await expect(carte(adm).getByText(`Étudiant : ${etudiants[1].prenom} ${etudiants[1].nom}`, { exact: true })).toBeVisible();
  await verifierAxe(adm);
  await carte(adm).getByRole("button", { name: "Signer", exact: true }).click();
  await expect(adm.getByText("Convention signée.")).toBeVisible();
  await expect(carte(adm).getByText("Signée", { exact: true })).toBeVisible();

  // 4. De retour chez l'étudiante : la signature est là, et la seule action qui reste est le suivi
  // (STA-02, lot 2) — corriger, redéposer ou supprimer une signée n'est plus offert
  await etu.reload();
  await expect(carte(etu).getByText("Signée", { exact: true })).toBeVisible();
  await expect(carte(etu).getByRole("button", { name: "Suivi du stage", exact: true })).toHaveCount(1);
  await expect(carte(etu).getByRole("button")).toHaveCount(1);

  // Le serveur tient la même règle : corriger une signée répond 409, jamais un succès silencieux
  const liste = await etu.request.get("/api/conventions-stage");
  // Pas de message dans expect ici : il lirait le corps, et le JSON ne serait plus lisible
  if (!liste.ok()) throw new Error(`liste des conventions : ${await liste.text()}`);
  const signee = (await liste.json()).data.find((convention) => convention.entreprise === entreprise);
  expect(signee, "la convention signée est dans la liste de son auteur").toBeTruthy();
  const correction = await etu.request.put(`/api/conventions-stage/${signee.id}`, {
    headers: await enTeteCsrf(etu),
    data: {
      entreprise,
      ville: signee.ville,
      poste: signee.poste,
      missions: signee.missions,
      date_debut: signee.date_debut,
      date_fin: signee.date_fin,
      tuteur: signee.tuteur,
    },
  });
  expect(correction.status(), `correction d'une convention signée : ${await correction.text()}`).toBe(409);
});
