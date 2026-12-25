/**
 * Suivi du stage (STA-02, lot 2) : la présence en entreprise se déclare par demi-journée, sans
 * séance, et le tuteur la saisit par un lien sans compte.
 *  - Une convention est écrite, déposée et signée par l'API : le lot 1 couvre déjà ce parcours
 *    à l'écran, celui-ci porte sur ce qui vient après la signature.
 *  - L'administration déclare une demi-journée : le taux apparaît, à 100 %. Un jalon se valide.
 *  - Le tuteur ouvre le lien dans un navigateur neuf, sans cookie : il ne voit que son stagiaire
 *    (un prénom et une initiale) et la semaine en cours, et déclare l'autre demi-journée.
 *  - L'apprenante, elle, lit le suivi sans pouvoir rien déclarer ; puis le lien est révoqué et la
 *    même adresse ne vaut plus rien.
 *
 * La convention reste en base : une signée ne se supprime pas, et la base des parcours est
 * recréée à chaque passage (serveur.mjs). Le nom d'entreprise porte un suffixe tiré au sort pour
 * qu'un --repeat-each ne mélange pas deux passages.
 * UIX-03, vague 2 (page 6) : la page du tuteur passe l'audit axe-core, avant et après sa saisie, puis
 * révoquée. Page sans compte, sans `main` : l'audit porte sur `body`.
 */
const { randomUUID } = require("node:crypto");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf, verifierAxe } = require("./outils.cjs");

// Trois sessions à la suite : l'étudiante, l'administration, un navigateur anonyme
test.setTimeout(120_000);

const entreprise = `Entreprise Suivi ${randomUUID().slice(0, 8)}`;
/** Une date civile décalée de n jours, à midi UTC : le même calendrier que le serveur. */
const decaler = (date, n) => {
  const journee = new Date(`${date}T12:00:00Z`);
  journee.setUTCDate(journee.getUTCDate() + n);
  return journee.toISOString().slice(0, 10);
};
// Un stage large autour d'aujourd'hui : la semaine en cours tombe forcément dedans
const jour = new Date().toISOString().slice(0, 10);
const dateDebut = decaler(jour, -30);
const dateFin = decaler(jour, 30);

test("la présence en entreprise se déclare par l'école puis par le tuteur, et le lien se révoque", async ({ browser, request }) => {
  const { admin, etudiants, motDePasse } = lireDonnees();
  const carte = (page) => page.getByRole("listitem").filter({ hasText: entreprise });

  // 1. Une convention signée : le préalable du suivi, posé par l'API (le lot 1 couvre l'écran)
  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[1].email, motDePasse, role: "etudiant" });
  const creation = await etu.request.post("/api/conventions-stage", {
    headers: await enTeteCsrf(etu),
    data: {
      entreprise,
      ville: "Casablanca",
      poste: "Développeuse web",
      missions: "Intégrer les écrans du portail et écrire leurs tests d'acceptation.",
      date_debut: dateDebut,
      date_fin: dateFin,
      tuteur: { nom: "Nadia Oulad", fonction: "Responsable technique", email: "nadia.oulad@exemple.test" },
    },
  });
  const corpsCreation = await creation.text();
  expect(creation.status(), `création : ${corpsCreation}`).toBe(201);
  const { id } = JSON.parse(corpsCreation);
  const depot = await etu.request.post(`/api/conventions-stage/${id}/depot`, { headers: await enTeteCsrf(etu) });
  expect(depot.ok(), `dépôt : ${await depot.text()}`).toBeTruthy();

  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  const signature = await adm.request.post(`/api/conventions-stage/${id}/signature`, { headers: await enTeteCsrf(adm) });
  expect(signature.ok(), `signature : ${await signature.text()}`).toBeTruthy();

  // 2. Le lien du tuteur : le jeton ne vaut que pour cette convention, et ne dit rien d'autre
  const lien = await adm.request.post(`/api/conventions-stage/${id}/lien-suivi`, { headers: await enTeteCsrf(adm) });
  const corpsLien = await lien.text();
  expect(lien.ok(), `lien du tuteur : ${corpsLien}`).toBeTruthy();
  const { jeton } = JSON.parse(corpsLien);

  // La page du tuteur, sans aucun cookie : la semaine en cours vient du serveur, pas du navigateur
  const publique = await request.get(`/api/suivi-stage/p/${jeton}`);
  const corpsPublique = await publique.text();
  expect(publique.ok(), `page publique : ${corpsPublique}`).toBeTruthy();
  const { semaine, presences } = JSON.parse(corpsPublique);
  // Un stage commencé, mais rien de déclaré : le taux n'existe pas encore, il ne vaut pas zéro
  expect(presences).toEqual([]);

  // 3. L'administration déclare une demi-journée et valide le démarrage
  await adm.goto("/conventions-stage");
  await adm.getByRole("textbox", { name: "Rechercher une entreprise, un poste ou une ville" }).fill(entreprise);
  await expect(carte(adm).getByText("Signée", { exact: true })).toBeVisible();
  await carte(adm).getByRole("button", { name: "Suivi du stage", exact: true }).click();

  const suivi = adm.getByRole("dialog");
  await expect(suivi.getByText("Aucune demi-journée déclarée pour l’instant : le taux n’existe pas encore.")).toBeVisible();
  await expect(suivi.getByText("Lien actif", { exact: true })).toBeVisible();
  // Le champ obligatoire s'annonce « Date * » : on le retrouve par son début
  await suivi.getByLabel(/^Date/).fill(semaine.debut);
  await suivi.getByRole("button", { name: "Déclarer", exact: true }).click();
  await expect(adm.getByText("Demi-journée déclarée.")).toBeVisible();
  await expect(suivi.getByText("100 %", { exact: true })).toBeVisible();

  await suivi.getByRole("button", { name: "Valider ce jalon", exact: true }).first().click();
  await expect(adm.getByText("Jalon validé.")).toBeVisible();
  await expect(suivi.getByText(/^Validé le /)).toHaveCount(1);

  // 4. Le tuteur, dans un navigateur neuf : il déclare l'autre demi-journée de la même journée
  const anonyme = await (await browser.newContext()).newPage();
  await anonyme.goto(`/suivi-stage/p/${jeton}`);
  const apprenante = `${etudiants[1].prenom} ${etudiants[1].nom.charAt(0).toUpperCase()}.`;
  await expect(anonyme.getByRole("heading", { name: `Suivi du stage de ${apprenante}`, exact: true })).toBeVisible();
  await expect(anonyme.getByText(entreprise, { exact: false })).toBeVisible();
  // Aucun courriel, aucun identifiant de compte : le lien ne montre que le nécessaire
  await expect(anonyme.getByText(etudiants[1].email, { exact: false })).toHaveCount(0);
  await verifierAxe(anonyme, "body");

  await anonyme.getByLabel(/^Date/).fill(semaine.debut);
  await anonyme.getByLabel("Moment", { exact: true }).click();
  await anonyme.getByRole("option", { name: "Après-midi", exact: true }).click();
  await anonyme.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(anonyme.getByText("Demi-journée enregistrée.")).toBeVisible();
  // La liste porte la demi-journée ; le select « Moment », lui, affiche encore le choix précédent
  await expect(anonyme.getByRole("paragraph").filter({ hasText: "Après-midi" })).toBeVisible();
  await expect(anonyme.getByText(/100 % · 2 présence/)).toBeVisible();
  await verifierAxe(anonyme, "body");

  // 5. L'apprenante lit le suivi, sans jamais pouvoir déclarer : le serveur ne lui en donne pas le droit
  await etu.goto("/conventions-stage");
  await carte(etu).getByRole("button", { name: "Suivi du stage", exact: true }).click();
  const lecture = etu.getByRole("dialog");
  await expect(lecture.getByText("100 %", { exact: true })).toBeVisible();
  await expect(lecture.getByText("Déclarée par le tuteur", { exact: true })).toBeVisible();
  await expect(lecture.getByRole("button", { name: "Déclarer", exact: true })).toHaveCount(0);
  await expect(lecture.getByRole("button", { name: "Retirer", exact: true })).toHaveCount(0);

  // 6. Révoqué, le lien rend la même page qu'un jeton inventé : plus rien à lire, plus rien à saisir
  await suivi.getByRole("button", { name: "Révoquer", exact: true }).click();
  await expect(adm.getByText("Lien du tuteur révoqué.")).toBeVisible();
  await expect(suivi.getByText("Aucun lien actif", { exact: true })).toBeVisible();
  await anonyme.reload();
  await expect(anonyme.getByText("Ce lien de suivi n’est plus valable. Demandez-en un nouveau à l’école.")).toBeVisible();
  await verifierAxe(anonyme, "body");
});
