/**
 * Parcours « Studio quiz » : l'enseignante crée un quiz à la main (choix unique, vrai ou faux),
 * ouvre une passation ; une étudiante la rejoint **sur téléphone par le QR code** (lien
 * /quiz/code/…, connexion puis retour au quiz), une autre **sur ordinateur par le code** ; toutes
 * deux répondent et rendent leur copie ; l'enseignante voit les deux copies dans les résultats.
 */
const { test, expect, devices } = require("@playwright/test");
const { lireDonnees, seConnecter } = require("./outils.cjs");

test.setTimeout(180_000);

const repondreEtRendre = async (page) => {
  await page.getByRole("radio", { name: /Port 22/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Enregistré" })).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Suivant" }).click();
  await page.getByRole("radio", { name: /Vrai/ }).click();
  await page.getByRole("button", { name: "Terminer" }).click();
  const rendre = page.getByRole("dialog", { name: "Envoyer vos réponses ?" });
  await expect(rendre).toContainText("Vous avez répondu à toutes les questions.");
  await rendre.getByRole("button", { name: "Envoyer mes réponses" }).click();
  await expect(page.getByRole("heading", { name: "Réponses envoyées" })).toBeVisible();
  await expect(page.getByText("100 %")).toBeVisible();
  // Quiz ouvert, sans date : la note, et rien du corrigé
  await expect(page.getByText("Le corrigé s’ouvrira quand votre enseignant fermera le quiz.")).toBeVisible();
  await expect(page.getByText("Quel port utilise SSH ?")).toHaveCount(0);
};

test("studio quiz : création, passation par QR code sur téléphone et par code sur ordinateur, résultats", async ({ page, browser }) => {
  const { enseignante, etudiants, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await page.getByRole("link", { name: "Toutes les applications", exact: true }).last().click();
  // ADM-01 lot d : les quiz sont une rubrique de l'Espace enseignant
  await page.getByRole("navigation", { name: "Applications disponibles" }).getByRole("heading", { name: "Espace enseignant", exact: true }).getByRole("link").click();
  await page.getByRole("navigation", { name: "Menu", exact: true }).getByText("Quiz", { exact: true }).click();
  await expect(page).toHaveURL(/\/studio-quiz$/);

  await page.getByRole("button", { name: "Créer un quiz" }).first().click();
  const nouveau = page.getByRole("dialog", { name: "Nouveau quiz" });
  await nouveau.getByRole("button", { name: /Partir de zéro/ }).click();
  await nouveau.getByRole("textbox", { name: "Titre du quiz" }).fill("Réseaux, contrôle 1");
  await nouveau.getByRole("button", { name: "Créer" }).click();
  await expect(page.getByRole("heading", { name: "Réseaux, contrôle 1" })).toBeVisible();

  // Question 1 : choix unique
  await page.getByRole("button", { name: "Ajouter une question" }).click();
  await page.getByRole("menuitem", { name: /Choix unique/ }).click();
  await page.getByRole("textbox", { name: "Énoncé" }).fill("Quel port utilise SSH ?");
  for (const [i, texte] of ["Port 21", "Port 22", "Port 23", "Port 80"].entries()) await page.getByRole("textbox", { name: `Option ${"ABCD"[i]}` }).fill(texte);
  await page.getByRole("radio", { name: "Bonne réponse : B" }).check();
  // Son temps en direct : borné comme le direct, puis gardé par le serveur
  const temps = page.getByRole("spinbutton", { name: "Temps en direct (secondes)" });
  await temps.fill("200");
  await expect(page.getByRole("status").filter({ hasText: "Durée : de 5 à 120 secondes" })).toBeVisible();
  await temps.fill("20");
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Question enregistrée")).toBeVisible();
  const idQuiz = page.url().match(/\/studio-quiz\/(\d+)/)[1];
  const quiz = await (await page.request.get(`/api/studio-quiz/questionnaires/${idQuiz}`)).json();
  expect(quiz.questions.map((q) => q.duree_s)).toEqual([20]);

  // Question 2 : vrai ou faux (vrai par défaut)
  await page.getByRole("button", { name: "Ajouter une question" }).click();
  await page.getByRole("menuitem", { name: /Vrai ou faux/ }).click();
  await page.getByRole("textbox", { name: "Énoncé" }).fill("BGP relie des systèmes autonomes.");
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("2 questions · 2 points")).toBeVisible();

  // Ouvrir la passation : les deux accès, code et QR code
  await page.getByRole("button", { name: "Diffuser ce quiz" }).click();
  const ouverture = page.getByRole("dialog", { name: "Diffuser ce quiz" });
  await ouverture.getByRole("button", { name: "Ouvrir", exact: true }).click();
  const acces = page.getByRole("dialog", { name: "Réseaux, contrôle 1" });
  const qr = acces.getByRole("img", { name: /QR code menant au quiz/ });
  await expect(qr).toBeVisible();
  const lien = (await qr.getAttribute("alt")).match(/https?:\/\/\S+\/quiz\/code\/([A-Z0-9]+)/);
  const code = lien[1];
  await expect(acces.getByText(code, { exact: true })).toBeVisible();

  // Étudiante 1, sur téléphone : le QR ouvre /quiz/code/<code>, connexion, retour au quiz
  const telephone = await browser.newContext({ ...devices["Pixel 7"], locale: "fr-FR" });
  const mobile = await telephone.newPage();
  await mobile.goto(`/quiz/code/${code}`);
  await expect(mobile).toHaveURL(/\/connexion\?next=/);
  await mobile.getByRole("textbox", { name: "Identifiant" }).fill(etudiants[1].email);
  await mobile.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(motDePasse);
  await mobile.getByRole("button", { name: "Connexion", exact: true }).click();
  await expect(mobile).toHaveURL(new RegExp(`/quiz/code/${code}$`), { timeout: 20_000 });
  // Premier affichage de la page sur le serveur de développement : compilée à la demande
  await expect(mobile.getByRole("heading", { name: "Réseaux, contrôle 1" })).toBeVisible({ timeout: 20_000 });
  await mobile.getByRole("button", { name: "Commencer" }).click();
  await repondreEtRendre(mobile);
  await telephone.close();

  // Étudiante 2, sur ordinateur : elle saisit le code dans « Quiz »
  const ordinateur = await browser.newContext({ locale: "fr-FR" });
  const pc = await ordinateur.newPage();
  await seConnecter(pc, { email: etudiants[2].email, motDePasse, role: "etudiant" });
  await pc.goto("/quiz");
  await pc.getByRole("textbox", { name: "Code" }).fill(code.toLowerCase());
  await pc.getByRole("button", { name: "Rejoindre" }).click();
  await pc.getByRole("button", { name: "Commencer" }).click();
  await repondreEtRendre(pc);

  // Résultats : deux copies, toutes deux réussies
  await acces.getByRole("button", { name: "Fermer" }).click();
  await page.getByRole("button", { name: "Diffusions" }).click();
  await expect(page.getByText("Le corrigé s’ouvre à la fermeture.")).toBeVisible();
  await page.getByRole("button", { name: "Résultats" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Réussi" })).toHaveCount(2);

  // Fermer ouvre le corrigé à l'étudiante
  await page.getByRole("button", { name: "Diffusions" }).click();
  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  const fermer = page.getByRole("dialog", { name: "Fermer cette diffusion ?" });
  await expect(fermer).toContainText("Le corrigé s’ouvrira aux étudiants.");
  await fermer.getByRole("button", { name: "Fermer", exact: true }).click();
  await expect(page.getByText("Fermée", { exact: true })).toBeVisible();
  await pc.reload();
  await expect(pc.getByText("Quel port utilise SSH ?")).toBeVisible();
  await pc.goto("/quiz");
  await expect(pc.getByText(/Corrigé ouvert/)).toBeVisible();

  // Rouvrir : l'avertissement, Échap qui rend le focus, puis « sans date »
  const rouvrir = page.getByRole("button", { name: "Rouvrir", exact: true });
  await rouvrir.click();
  const fenetre = page.getByRole("dialog", { name: "Rouvrir le quiz" });
  await expect(fenetre).toContainText("Le corrigé sera caché jusqu’à la prochaine fermeture. Des étudiants ont pu le lire.");
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => (await window.axe.run('[role="dialog"]', { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })).violations.map((v) => v.id));
  expect(violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(fenetre).toHaveCount(0);
  await expect(rouvrir).toBeFocused();

  // Une date passée : le refus s'affiche sous le champ, la saisie reste
  await rouvrir.click();
  const fin = fenetre.getByLabel("Nouvelle date de fin (facultatif)");
  await fin.fill("2020-01-01T10:00");
  await fenetre.getByRole("button", { name: "Rouvrir" }).click();
  await expect(fenetre.getByRole("alert")).toContainText("La fermeture doit être dans le futur");
  await expect(fin).toHaveValue("2020-01-01T10:00");
  await fin.fill("");
  await fenetre.getByRole("button", { name: "Rouvrir" }).click();
  await expect(page.getByText("Ouverte", { exact: true })).toBeVisible();
  await pc.reload();
  await expect(pc.getByRole("button", { name: /Réseaux, contrôle 1/ })).toBeVisible();
  await expect(pc.getByText(/Corrigé ouvert/)).toHaveCount(0);
  await ordinateur.close();

  // Diffuser directement depuis « Quiz », sans passer par l'éditeur
  await page.goto("/studio-quiz");
  await page.getByRole("button", { name: "Diffuser" }).first().click();
  const depuisListe = page.getByRole("dialog", { name: "Diffuser ce quiz" });
  await depuisListe.getByRole("button", { name: "Ouvrir", exact: true }).click();
  await expect(page.getByRole("img", { name: /QR code menant au quiz/ })).toBeVisible();

  // Page Activités : plus de quiz (SC-3) ; « Quiz » est dans le menu et diffuse en direct ou au rythme de chacun
  await page.goto("/jeux");
  await expect(page.getByRole("heading", { name: "Activités", level: 2 })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("region", { name: "Quiz", exact: true })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Quiz en direct" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Lancer un quiz" })).toHaveCount(0);
});

test("studio quiz : aperçu local, import v1 et impression sans correction", async ({ page }) => {
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: "enseignant" });
  await page.goto("/studio-quiz");
  await expect(page.locator("#contenu").getByRole("heading", { name: "Quiz", exact: true })).toBeVisible({ timeout: 20_000 });

  await page.getByRole("heading", { name: "Réseaux, contrôle 1" }).click();
  await expect(page.getByRole("heading", { name: "Réseaux, contrôle 1" })).toBeVisible();
  await page.getByRole("button", { name: "Aperçu" }).click();
  const apercu = page.getByRole("complementary", { name: "Aperçu élève" });
  await expect(apercu).toBeVisible();
  await expect(apercu.getByText("Quel port utilise SSH ?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Commencer", exact: true })).toHaveCount(0);

  await page.goto("/studio-quiz");
  await page.getByRole("button", { name: "Créer un quiz" }).first().click();
  const nouveau = page.getByRole("dialog", { name: "Nouveau quiz" });
  const fichier = {
    name: "quiz-v1.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        format: "hestim-studio-quiz",
        version: 1,
        titre: "Import reseaux v1",
        questions: [{ type: "vrai_faux", enonce: "Le port 22 est celui de SSH", points: 1, donnees: { reponse: true } }],
      }),
    ),
  };
  const choix = page.waitForEvent("filechooser");
  await nouveau.getByRole("button", { name: /Importer un fichier/ }).click();
  await (await choix).setFiles(fichier);
  await expect(page.getByRole("heading", { name: "Import reseaux v1" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("textbox", { name: "Énoncé" })).toHaveValue("Le port 22 est celui de SSH");

  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Imprimer" }).click();
  const feuille = await popupPromise;
  await feuille.waitForLoadState("domcontentloaded");
  const html = await feuille.content();
  expect(html).toContain("Le port 22 est celui de SSH");
  expect(html).toContain("Vrai");
  expect(html).toContain("Faux");
  expect(html).not.toMatch(/bonne réponse|correction|réponse juste/i);
  await feuille.close();
});
