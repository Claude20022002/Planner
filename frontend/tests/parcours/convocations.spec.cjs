/**
 * Parcours EDT-06 (convocations aux examens, plan docs/conception/emploi-du-temps/edt-06-convocations.md, § 8) :
 * l'administration publie un examen depuis l'écran des examens ; l'étudiante lit sa salle, sa place et son
 * heure dans « Mes examens » ; la liste d'émargement s'ouvre dans une fenêtre d'impression.
 * axe-core (WCAG A/AA) sur « Mes examens » et sur le menu d'impression ouvert (RI-14).
 * L'épreuve est posée par l'API, sur le groupe, le module et une salle de la séance du jeu de données.
 * UIX-03, vague 2 (complément) : la page Examens de l'administration passe l'audit axe-core (`verifierAxe`).
 */
const { test, expect } = require("@playwright/test");
const { enTeteCsrf, lireDonnees, seConnecter, verifierAxe } = require("./outils.cjs");

test.setTimeout(120_000);

const REGLES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function verifierAccessibilite(page, selecteur = "main") {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async ({ selecteur, regles }) => {
    const { violations } = await window.axe.run(selecteur, { runOnly: { type: "tag", values: regles } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, { selecteur, regles: REGLES });
  expect(violations, `Violations WCAG A/AA (${selecteur})`).toEqual([]);
}

test("convocations : l'administration publie, l'étudiante lit sa place, la liste d'émargement s'imprime", async ({ browser }) => {
  const { admin, etudiants, motDePasse, seance } = lireDonnees();
  const adm = await (await browser.newContext()).newPage();
  await seConnecter(adm, { email: admin.email, motDePasse, role: "admin" });
  const lire = async (chemin) => {
    const reponse = await adm.request.get(`/api${chemin}`);
    expect(reponse.ok(), `${chemin} : ${await reponse.text()}`).toBeTruthy();
    return reponse.json();
  };
  const brute = await lire(`/affectations/${seance.id}`);
  const affectation = brute.affectation ?? brute.data ?? brute;
  // La plus grande salle : assez de places d'examen pour les étudiants réels du groupe
  const salles = await lire("/salles?limit=200");
  const salle = (salles.data ?? salles).sort((a, b) => b.capacite - a.capacite)[0];

  // Un dimanche lointain, l'après-midi : aucune séance du groupe ; l'effectif déclaré du groupe dépasse
  // les places d'examen de la salle, d'où le forçage tracé (la liste réelle, elle, y tient)
  const titre = `Examen du parcours ${Date.now().toString(36)}`;
  const cree = await adm.request.post("/api/examens", {
    headers: await enTeteCsrf(adm),
    data: { titre, id_cours: affectation.id_cours, date: "2027-06-20", heure_debut: "14:00", heure_fin: "16:00", groupes: [affectation.id_groupe], salles: [{ id_salle: salle.id_salle }], forcer: true, justification: "Parcours EDT-06" },
  });
  expect(cree.ok(), `création de l'épreuve : ${await cree.text()}`).toBeTruthy();

  // Publication depuis l'écran : les places sont posées
  await adm.goto("/gestion/examens");
  const ligne = adm.getByRole("row").filter({ hasText: titre });
  await ligne.getByRole("button", { name: "Publier" }).click();
  await expect(adm.getByText("Épreuve publiée")).toBeVisible();
  const menu = ligne.getByRole("button", { name: "Impressions de l’épreuve" });
  await expect(menu).toBeVisible();
  await verifierAxe(adm);

  // L'étudiante : sa salle, sa place, son heure, et l'impression de sa convocation
  const etu = await (await browser.newContext()).newPage();
  await seConnecter(etu, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await etu.goto("/mes-examens");
  await expect(etu.getByText(new RegExp(`Salle ${salle.nom_salle} · place \\d+ · convocation à 14:00`))).toBeVisible();
  await expect(etu.getByRole("button", { name: "Imprimer ma convocation" })).toBeVisible();
  await verifierAccessibilite(etu);

  // L'administration publie de nouveau depuis le menu (question 16) : même route, places gardées
  await menu.click();
  await expect(adm.getByRole("menuitem", { name: /Publier de nouveau/ })).toBeVisible();
  // Fin du fondu d'ouverture : axe mesure le contraste avec l'opacité du moment
  await expect(adm.locator(".MuiMenu-paper")).toHaveCSS("opacity", "1");
  await verifierAccessibilite(adm, '[role="menu"]');
  // Publier notifie : la confirmation nomme l'épreuve et la conséquence (RI-07)
  await adm.getByRole("menuitem", { name: /Publier de nouveau/ }).click();
  const confirmation = adm.getByRole("dialog", { name: `Publier de nouveau « ${titre} »` });
  await expect(confirmation.getByText(/garde sa place/)).toBeVisible();
  await expect(adm.locator(".MuiDialog-container")).toHaveCSS("opacity", "1");
  await verifierAccessibilite(adm, '[role="dialog"]');
  const [republiee] = await Promise.all([
    adm.waitForResponse((r) => r.url().endsWith("/publier") && r.request().method() === "PATCH"),
    confirmation.getByRole("button", { name: "Publier de nouveau" }).click(),
  ]);
  expect(republiee.status()).toBe(200);
  await etu.reload();
  await expect(etu.getByText(new RegExp(`Salle ${salle.nom_salle} · place \\d+ · convocation à 14:00`))).toBeVisible();

  // L'administration : la liste d'émargement de la salle s'ouvre dans une fenêtre d'impression
  await menu.click();
  const [fenetre] = await Promise.all([adm.context().waitForEvent("page"), adm.getByRole("menuitem", { name: "Listes d’émargement" }).click()]);
  await expect(fenetre.locator("h1").first()).toHaveText(`Liste d’émargement — Salle ${salle.nom_salle}`);
  await expect(fenetre.getByRole("columnheader", { name: "Signature" })).toBeVisible();
});
