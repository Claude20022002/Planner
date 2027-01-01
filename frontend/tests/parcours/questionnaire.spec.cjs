/**
 * Parcours QJE-14c : ouvrir un questionnaire à la classe, y répondre par deux chemins, sur un poste
 * partagé et avec une coupure, puis lire la synthèse. Données fictives.
 */
const path = require("node:path");
const { test, expect } = require("@playwright/test");
const mysql = require(path.join(__dirname, "../../../backend/node_modules/mysql2/promise"));
const { enTeteCsrf, lireDonnees, seConnecter } = require("./outils.cjs");

test.describe.configure({ mode: "serial", timeout: 180_000 });

// Un second essai de la CI rejoue la série sur la même base : le titre du premier y est encore ouvert
const TITRE = `Avis sur la salle de travaux pratiques ${Date.now()}`;
const Q_VENUE = "Etes-vous venu a l atelier ?";
const Q_NOTE = "Comment notez-vous l atelier ?";
const Q_PLACES = "Combien de places faudrait-il ?";
let idQuestionnaire;
let session;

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

test.beforeAll(() => interrupteur(true));
test.afterAll(() => interrupteur(false));

const axeSansViolation = async (page, contexte) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const { violations: liste } = await window.axe.run("main", { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
    return liste.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  });
  expect(violations, `Violations WCAG A/AA : ${contexte}`).toEqual([]);
};

const sansDebordement = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

const envoyerApi = async (page, methode, url, data) => {
  const r = await page.request[methode](`/api/studio-quiz${url}`, { headers: await enTeteCsrf(page), data });
  expect(r.ok(), `${methode} ${url} : ${await r.text()}`).toBeTruthy();
  return r.json();
};

const enEnseignante = async (page) => {
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
};
const enEtudiant = async (page, rang) => {
  const { etudiants, motDePasse } = lireDonnees();
  await seConnecter(page, { email: etudiants[rang].email, motDePasse, role: "etudiant" });
};
const suivant = (page) => page.getByRole("button", { name: "Suivant", exact: true }).click();
const envoyer = (page) => page.getByRole("button", { name: "Envoyer mes réponses" }).click();
const envoyee = (page) => expect(page.getByRole("heading", { name: "Réponse envoyée" })).toBeFocused({ timeout: 15_000 });

test("l’enseignante compose puis ouvre à sa classe : date proposée, code et date d’effacement", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enEnseignante(page);
  const quiz = await envoyerApi(page, "post", "/questionnaires", { titre: TITRE, nature: "questionnaire", anonyme: true });
  idQuestionnaire = quiz.id_questionnaire;
  const base = `/questionnaires/${idQuestionnaire}`;
  const section = async (titre) => (await envoyerApi(page, "post", `${base}/sections`, { titre })).id_section;
  const [venue, avis, suite] = [await section("Venue"), await section("Votre avis"), await section("Pour la suite")];
  await envoyerApi(page, "post", `${base}/questions`, {
    type: "choix_unique", enonce: Q_VENUE, obligatoire: true, id_section: venue,
    donnees: { options: [{ id: "o1", texte: "Oui" }, { id: "o2", texte: "Non" }] }, sauts: { o2: { vers: "section", id_section: suite } },
  });
  await envoyerApi(page, "post", `${base}/questions`, { type: "echelle_lineaire", enonce: Q_NOTE, obligatoire: true, id_section: avis, donnees: { minimum: 1, maximum: 5 } });
  await envoyerApi(page, "post", `${base}/questions`, { type: "numerique", enonce: Q_PLACES, id_section: suite, donnees: {} });

  await page.goto(`/studio-quiz/${idQuestionnaire}`);
  await page.getByRole("button", { name: "Ouvrir à une classe" }).click();
  const dialogue = page.getByRole("dialog", { name: "Ouvrir ce questionnaire" });
  await expect(dialogue.getByText(/ne se rouvre pas/)).toBeVisible();
  await expect(dialogue.getByLabel(/Dernier jour pour répondre/)).not.toHaveValue("");
  await expect(dialogue.getByRole("checkbox", { name: /modifier sa réponse/ })).toHaveCount(0);
  await expect(dialogue.getByRole("checkbox", { name: "Prévenir la classe" })).toBeChecked();
  const { seance } = lireDonnees();
  const classe = dialogue.getByRole("combobox", { name: /Classe/ });
  if (!(await classe.textContent()).includes(seance.groupe)) {
    await classe.click();
    await page.getByRole("option", { name: `${seance.groupe} · ${seance.cours}` }).click();
  }
  const reponse = page.waitForResponse((r) => r.url().endsWith(`${base}/sessions`) && r.request().method() === "POST");
  await dialogue.getByRole("button", { name: "Ouvrir", exact: true }).click();
  session = await (await reponse).json();
  await expect(page.getByText(/étudiants sont prévenus/)).toBeVisible();
  await expect(page.getByText(/Toutes les réponses seront effacées le/)).toBeVisible();
});

test("chemin complet, à 390 px : oubli signalé, brouillon gardé, coupure à l’envoi", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enEtudiant(page, 0);
  // La page du cours, où mène la notification, le propose aussi
  await page.goto(`/mes-cours/${session.id_cours}/${session.id_groupe}`);
  const ligne = page.getByRole("region", { name: "À remplir" }).getByRole("link", { name: new RegExp(TITRE) });
  await expect(ligne).toHaveAttribute("href", `/quiz/questionnaire/${session.id_session}`, { timeout: 20_000 });
  await axeSansViolation(page, "cours avec un questionnaire à remplir");
  await sansDebordement(page);
  await page.goto("/quiz");
  await page.getByRole("region", { name: "À remplir" }).getByRole("button", { name: new RegExp(TITRE) }).click();
  await expect(page.getByText(/Votre enseignant ne saura pas ce que vous avez répondu/)).toBeVisible();
  await suivant(page);
  const question = page.getByRole("group", { name: new RegExp(Q_VENUE.replace("?", "\\?")) }).first();
  await expect(question).toBeFocused();
  await expect(page.getByText("Répondez à cette question pour continuer.")).toBeVisible();
  await axeSansViolation(page, "page avec un oubli");
  await sansDebordement(page);
  await page.getByRole("radio", { name: "Oui" }).click();
  await suivant(page);
  await expect(page.getByRole("heading", { name: "Votre avis" })).toBeFocused();
  await page.getByRole("radio", { name: "4", exact: true }).check();

  // Rechargé : l'onglet garde les réponses
  await page.reload();
  await expect(page.getByRole("radio", { name: "Oui" })).toBeChecked();
  await suivant(page);
  await expect(page.getByRole("radio", { name: "4", exact: true })).toBeChecked();
  await suivant(page);
  await page.getByRole("textbox", { name: "Votre réponse" }).fill("24");

  await page.context().setOffline(true);
  await envoyer(page);
  await expect(page.getByRole("alert").filter({ hasText: "Vos réponses restent dans cette page" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Votre réponse" })).toHaveValue("24");
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Réessayer" }).click();
  await envoyee(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Votre réponse est déjà enregistrée" })).toBeVisible();
});

test("poste partagé : le suivant ne lit pas le brouillon, et passe par l’autre chemin au clavier", async ({ page }) => {
  await enEtudiant(page, 1);
  await page.goto(`/quiz/questionnaire/${session.id_session}`);
  await page.getByRole("radio", { name: "Non" }).click();
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter((c) => c.startsWith("planner.questionnaire.brouillon.")).length)).toBe(1);
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/connexion/);
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter((c) => c.startsWith("planner.questionnaire.brouillon.")).length)).toBe(0);

  await enEtudiant(page, 2);
  await page.goto(`/quiz/code/${session.code}`);
  await expect(page).toHaveURL(new RegExp(`/quiz/questionnaire/${session.id_session}$`));
  await expect(page.getByRole("radio", { name: "Non" })).not.toBeChecked();
  await page.getByRole("radio", { name: "Non" }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Suivant", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Pour la suite" })).toBeFocused();
  await envoyer(page);
  await envoyee(page);
});

test("synthèse masquée avant la fermeture, lisible ensuite, sans chiffre sous 3 réponses à une question", async ({ page, browser }) => {
  const troisieme = await browser.newContext();
  const autre = await troisieme.newPage();
  await enEtudiant(autre, 3);
  await autre.goto(`/quiz/questionnaire/${session.id_session}`);
  await autre.getByRole("radio", { name: "Non" }).click();
  await suivant(autre);
  await envoyer(autre);
  await envoyee(autre);
  await troisieme.close();

  await page.setViewportSize({ width: 1440, height: 900 });
  await enEnseignante(page);
  await page.goto(`/studio-quiz/${idQuestionnaire}?onglet=passations`);
  await expect(page.getByText(/^3 réponses ·/)).toBeVisible();
  await page.getByRole("button", { name: "Synthèse" }).click();
  await expect(page.getByText(/s’affiche après sa fermeture/)).toBeVisible();
  await expect(page.getByText(Q_VENUE)).toHaveCount(0);
  await page.getByRole("button", { name: "Retour aux réponses" }).click();
  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Fermer", exact: true }).click();
  await expect(page.getByText("Fermé", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Rouvrir" })).toHaveCount(0);
  await page.getByRole("button", { name: "Synthèse" }).click();
  await expect(page.getByRole("row", { name: "Non 2" })).toBeVisible();
  await expect(page.getByText("Pas assez de réponses")).toHaveCount(2);
  await axeSansViolation(page, "synthèse");
  await page.setViewportSize({ width: 390, height: 844 });
  await sansDebordement(page);
});

test("anglais, puis arabe de droite à gauche", async ({ page }) => {
  await enEnseignante(page);
  for (const [langue, onglet] of [["en", "Answers"], ["ar", "الإجابات"]]) {
    await page.evaluate((l) => localStorage.setItem("hp.lang", l), langue);
    await page.goto(`/studio-quiz/${idQuestionnaire}?onglet=passations`);
    await expect(page.getByRole("button", { name: onglet, exact: true })).toBeVisible({ timeout: 20_000 });
    if (langue === "ar") await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await axeSansViolation(page, `réponses, ${langue}`);
  }
  await page.evaluate(() => localStorage.setItem("hp.lang", "fr"));
});
