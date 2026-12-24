/**
 * Parcours QJE-14b : trois sections, deux chemins, déplacements, coupure, interrupteur. Données fictives.
 */
const path = require("node:path");
const { test, expect } = require("@playwright/test");
const mysql = require(path.join(__dirname, "../../../backend/node_modules/mysql2/promise"));
const { lireDonnees, seConnecter } = require("./outils.cjs");

test.describe.configure({ mode: "serial", timeout: 180_000 });

const TITRE = "Avis sur un atelier";
const TITRE_SAUT = "Saut a expliquer";

const interrupteur = async (allume) => {
  const connexion = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3307),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "test_root",
    database: process.env.PARCOURS_DB || "hestim_b_parcours_test",
  });
  await connexion.query("UPDATE ConfigurationEtablissement SET questionnaires_actifs = ? WHERE id = 1", [allume ? 1 : 0]);
  await connexion.end();
};

test.afterAll(async () => {
  await interrupteur(false);
});

const axeSansViolation = async (page, selecteur) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async (cible) => {
    const { violations: liste } = await window.axe.run(cible, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
    return liste.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, selecteur);
  expect(violations, "Violations WCAG A/AA dans " + selecteur).toEqual([]);
};

const ouvrirBanque = async (page) => {
  await page.goto("/studio-quiz");
  await expect(page.locator("#contenu").getByRole("heading", { name: /Mes quiz|My quizzes|اختباراتي/ })).toBeVisible({ timeout: 20_000 });
};

const creerQuestionnaire = async (page, titre) => {
  await page.getByRole("button", { name: /Créer un quiz|Create a quiz|إنشاء اختبار/ }).first().click();
  const dialogue = page.getByRole("dialog");
  await dialogue.getByRole("button", { name: /Questionnaire non noté|Unscored questionnaire|استبيان غير مُقيَّم/ }).click();
  await dialogue.getByRole("textbox", { name: /Titre du questionnaire|Questionnaire title|عنوان الاستبيان/ }).fill(titre);
  await dialogue.getByRole("button", { name: /^(Créer|Create|إنشاء)$/ }).click();
  await expect(page.getByRole("heading", { name: titre })).toBeVisible({ timeout: 20_000 });
};

const ajouterSection = async (page, titre) => {
  await page.getByRole("button", { name: "Ajouter une section" }).click();
  const dialogue = page.getByRole("dialog", { name: "Ajouter une section" });
  await dialogue.getByRole("textbox", { name: "Titre de la section" }).fill(titre);
  await dialogue.getByRole("button", { name: "Créer la section" }).click();
  await expect(dialogue).toBeHidden();
  await expect(page.getByRole("heading", { name: titre })).toBeVisible();
};

const ajouterQuestion = async (page, { section, type, enonce, options, obligatoire, saut }) => {
  const region = page.getByRole("region", { name: section });
  await region.getByRole("button", { name: "Ajouter une question" }).last().click();
  await page.getByRole("menuitem", { name: type }).click();
  await page.getByRole("textbox", { name: "Énoncé" }).fill(enonce);
  if (options) {
    const noms = type === "Liste déroulante" ? ["1", "2", "3", "4"] : ["A", "B", "C", "D"];
    for (const [i, texte] of options.entries()) {
      await page.getByRole("textbox", { name: `Option ${noms[i]}` }).fill(texte);
    }
  }
  if (obligatoire) await page.getByRole("switch", { name: "Obligatoire" }).check();
  if (saut) {
    await page.getByRole("combobox", { name: saut.option }).click();
    await page.getByRole("option", { name: saut.vers, exact: true }).click();
  }
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Question enregistrée")).toBeVisible({ timeout: 10_000 });
};

const composerTroisSections = async (page) => {
  await ajouterSection(page, "Participation");
  await ajouterSection(page, "Retour");
  await ajouterSection(page, "Suite");
  await ajouterQuestion(page, {
    section: "Participation",
    type: "Choix unique",
    enonce: "As-tu participe ?",
    options: ["Oui", "Non"],
    obligatoire: true,
    saut: { option: "Non", vers: "Suite" },
  });
  await ajouterQuestion(page, { section: "Retour", type: "Échelle linéaire", enonce: "Comment evalues-tu l atelier ?" });
  await ajouterQuestion(page, {
    section: "Suite",
    type: "Liste déroulante",
    enonce: "Quel format preferes-tu ?",
    options: ["Atelier", "Cours"],
  });
};

const deuxChemins = async (page) => {
  await page.getByRole("button", { name: /^(Aperçu|Preview|معاينة)$/ }).click();
  const apercu = page.getByRole("complementary", { name: /Aperçu élève|Student preview|معاينة المتعلم/ });
  await expect(apercu).toBeVisible();
  await expect(page.getByText("Cannot read properties of undefined")).toHaveCount(0);
  await apercu.getByRole("radio", { name: "Oui" }).click();
  await apercu.getByRole("button", { name: /^(Suivant|Next|التالي)$/ }).click();
  await expect(apercu.getByText("Comment evalues-tu l atelier ?")).toBeVisible();
  await apercu.getByRole("button", { name: /Recommencer|Start again|البدء من جديد/ }).click();
  await apercu.getByRole("radio", { name: "Non" }).click();
  await apercu.getByRole("button", { name: /^(Suivant|Next|التالي)$/ }).click();
  await expect(apercu.getByText("Quel format preferes-tu ?")).toBeVisible();
};

const ouvrirTitre = async (page, titre) => {
  await page.getByRole("heading", { name: titre }).click();
  await expect(page.getByRole("heading", { name: titre, level: 1 })).toBeVisible();
};

test("trois sections et deux chemins sans passation, à 1440 px", async ({ page }) => {
  await interrupteur(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await ouvrirBanque(page);
  await creerQuestionnaire(page, TITRE);
  await composerTroisSections(page);
  await deuxChemins(page);
  await expect(page.getByRole("button", { name: "Fermer l’aperçu" })).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Fermer l’aperçu" })).toBeEnabled();
  await page.getByRole("button", { name: "Fermer l’aperçu" }).click();
  await expect(page.getByRole("button", { name: "Aperçu" })).toBeFocused();
  await axeSansViolation(page, "main");
});

test("trois sections et deux chemins sans passation, à 390 px", async ({ page }) => {
  await interrupteur(true);
  await page.setViewportSize({ width: 390, height: 844 });
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await ouvrirBanque(page);
  await ouvrirTitre(page, TITRE);
  await deuxChemins(page);
  await expect(page.getByRole("button", { name: "Fermer l’aperçu" })).toHaveCount(1);
  await page.getByRole("button", { name: "Fermer l’aperçu" }).click();
  await expect(page.getByRole("button", { name: "Aperçu" })).toBeFocused();
  const barre = page.getByRole("navigation", { name: "Menu" });
  await expect(barre).toBeVisible();
  const dernier = page.getByRole("button", { name: "Ajouter une question" }).last();
  await dernier.scrollIntoViewIfNeeded();
  const [boite, nav] = await Promise.all([dernier.boundingBox(), barre.boundingBox()]);
  expect(boite.y + boite.height).toBeLessThanOrEqual(nav.y + 1);
});

test("déplacer une question et une section au clavier, au toucher sans glisser et au glisser natif", async ({ page }) => {
  await interrupteur(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await ouvrirBanque(page);
  await ouvrirTitre(page, TITRE);
  const id = page.url().match(/\/studio-quiz\/(\d+)/)[1];
  const avant = await (await page.request.get(`/api/studio-quiz/questionnaires/${id}`)).json();
  const participation = avant.questions.find((q) => q.enonce === "As-tu participe ?");

  await page.getByRole("button", { name: "Déplacer : As-tu participe ?", exact: true }).focus();
  await page.keyboard.press("Alt+ArrowDown");
  await expect(page.getByRole("status").filter({ hasText: /Déplacé en place/ })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(`#carte-${participation.id_question}`)).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: TITRE, level: 1 })).toBeVisible({ timeout: 20_000 });
  const apresClavier = await (await page.request.get(`/api/studio-quiz/questionnaires/${id}`)).json();
  const participationApres = apresClavier.questions.find((q) => q.id_question === participation.id_question);
  expect(participationApres.id_section).not.toBe(participation.id_section);

  await page.getByRole("button", { name: "Déplacer : Comment evalues-tu l atelier ?", exact: true }).click();
  await page.getByRole("menuitem", { name: /Participation, place/ }).click();
  await expect(page.getByRole("status").filter({ hasText: /Déplacé en place/ })).toBeVisible({ timeout: 10_000 });
  const carteRetour = apresClavier.questions.find((q) => q.enonce === "Comment evalues-tu l atelier ?");
  await expect(page.locator(`#carte-${carteRetour.id_question}`)).toBeFocused();

  await page.getByRole("button", { name: "Poignée pour déplacer : Suite" }).dragTo(page.getByRole("region", { name: "Participation" }));
  await expect(page.getByRole("status").filter({ hasText: /Déplacé en place|Cette place/ })).toBeVisible({ timeout: 10_000 });
  await page.reload();
  const apres = await (await page.request.get(`/api/studio-quiz/questionnaires/${id}`)).json();
  expect(apres.sections.map((s) => s.titre).sort()).toEqual(["Participation", "Retour", "Suite"]);
  await expect(page.getByRole("heading", { name: apres.sections.slice().sort((a, b) => a.ordre - b.ordre)[0].titre })).toBeVisible();
});

test("saisies gardées sur coupure et saut refusé expliqué", async ({ page }) => {
  await interrupteur(true);
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await ouvrirBanque(page);
  await creerQuestionnaire(page, TITRE_SAUT);
  await ajouterSection(page, "Participation");
  await ajouterSection(page, "Suite");
  await ajouterQuestion(page, {
    section: "Participation",
    type: "Choix unique",
    enonce: "As-tu participe ?",
    options: ["Oui", "Non"],
    saut: { option: "Non", vers: "Suite" },
  });
  await ajouterQuestion(page, { section: "Suite", type: "Liste déroulante", enonce: "Quel format preferes-tu ?", options: ["Atelier", "Cours"] });

  await page.getByText("As-tu participe ?").click();
  const enonce = page.getByRole("textbox", { name: "Énoncé" });
  await enonce.fill("As-tu participe a l atelier ?");
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(enonce).toHaveValue("As-tu participe a l atelier ?");
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Question enregistrée")).toBeVisible({ timeout: 10_000 });

  await page.getByRole("button", { name: "Déplacer : Suite", exact: true }).click();
  await page.getByRole("menuitem", { name: "Place 1" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /saut|section/i })).toBeVisible({ timeout: 10_000 });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Participation" })).toBeVisible();
  const id = page.url().match(/\/studio-quiz\/(\d+)/)[1];
  const detail = await (await page.request.get(`/api/studio-quiz/questionnaires/${id}`)).json();
  expect(detail.sections.slice().sort((a, b) => a.ordre - b.ordre).map((s) => s.titre)).toEqual(["Participation", "Suite"]);
});

test("non noté masqué à l’arrêt, quiz noté utilisable", async ({ page }) => {
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await interrupteur(true);
  await ouvrirBanque(page);
  await page.getByRole("button", { name: "Créer un quiz" }).first().click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Questionnaire non noté" })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Annuler" }).click();

  await interrupteur(false);
  await page.reload();
  await expect(page.getByRole("heading", { name: TITRE })).toHaveCount(0);
  await page.getByRole("button", { name: "Créer un quiz" }).first().click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Questionnaire non noté" })).toHaveCount(0);
  await page.getByRole("dialog").getByRole("button", { name: /Partir de zéro/ }).click();
  await page.getByRole("textbox", { name: "Titre du quiz" }).fill("Controle de reseaux");
  await page.getByRole("button", { name: "Créer" }).click();
  await expect(page).toHaveURL(/\/studio-quiz\/\d+/);
  await expect(page.getByRole("heading", { name: "Controle de reseaux" })).toBeVisible();
  await page.getByRole("button", { name: "Ajouter une question" }).click();
  await expect(page.getByRole("menuitem", { name: /Choix unique/ })).toBeVisible();
  await page.getByRole("menuitem", { name: /Choix unique/ }).click();
  await expect(page.getByRole("textbox", { name: "Énoncé" })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("textbox", { name: "Énoncé" }).fill("SSH ecoute sur le port 22");
  for (const [i, texte] of ["Port 21", "Port 22", "Port 23", "Port 80"].entries()) await page.getByRole("textbox", { name: `Option ${"ABCD"[i]}` }).fill(texte);
  await page.getByRole("radio", { name: "Bonne réponse : B" }).check();
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Question enregistrée")).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Aperçu" }).click();
  await expect(page.getByRole("heading", { name: "Aperçu élève" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Aperçu élève" }).getByText("SSH ecoute sur le port 22")).toBeVisible();
  await interrupteur(true);
});

test("l’aperçu ne compte que des lectures, aucune route d’écriture", async ({ page }) => {
  await interrupteur(true);
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await ouvrirBanque(page);
  await ouvrirTitre(page, TITRE);
  const vues = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/")) vues.push({ methode: req.method(), url: req.url() });
  });
  await page.getByRole("button", { name: "Aperçu" }).click();
  await expect(page.getByRole("heading", { name: "Aperçu élève" })).toBeVisible();
  const ecritures = vues.filter((r) => !["GET", "HEAD"].includes(r.methode));
  expect(ecritures, JSON.stringify(ecritures)).toEqual([]);
  expect(vues.some((r) => /sessions|tentatives|passations/.test(r.url))).toBeFalsy();
});

test("recette en anglais et en arabe RTL", async ({ page }) => {
  await interrupteur(true);
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await page.evaluate(() => localStorage.setItem("hp.lang", "en"));
  await ouvrirBanque(page);
  await ouvrirTitre(page, TITRE);
  await expect(page.getByRole("button", { name: "Preview" })).toBeVisible();
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("heading", { name: "Student preview" })).toBeVisible();
  await axeSansViolation(page, "main");

  await page.evaluate(() => localStorage.setItem("hp.lang", "ar"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("button", { name: "معاينة" })).toBeVisible();
  await page.getByRole("button", { name: "معاينة" }).click();
  await expect(page.getByRole("heading", { name: "معاينة المتعلم" })).toBeVisible();
  await axeSansViolation(page, "main");
  await page.evaluate(() => localStorage.setItem("hp.lang", "fr"));
});
