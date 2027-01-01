/**
 * Parcours « espace de cours » (docs/archives/plans/espace-de-cours.md, lots E-3 et E-5) : l'enseignante
 * ouvre sa classe depuis Mes classes, dépose un fichier et ajoute un lien, en masque un ; un
 * étudiant de la classe retrouve le cours dans « Mes cours » et n'y voit que ce qui est publié, dans le
 * Flux et dans « Travaux et devoirs » (COU-16) ; l'onglet reste dans l'adresse.
 * La Bibliothèque est la fausse de fausseBibliotheque.mjs. PARCOURS_CAPTURES=<dossier> enregistre
 * des captures des écrans, pour la relecture visuelle.
 * UIX-03, vague 2 (page 2) : « Mes cours », côté étudiant, passe l'audit axe-core une fois chargée.
 */
const path = require("node:path");
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, ouvrirClasse, verifierAxe } = require("./outils.cjs");

const capturer = async (page, nom) => {
  if (process.env.PARCOURS_CAPTURES) await page.screenshot({ path: path.join(process.env.PARCOURS_CAPTURES, `${nom}.png`), fullPage: true });
};

const pdf = (name) => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF\n") });

// Glisser-déposer : même voie que le choix au clavier, sans passer par le sélecteur.
const deposerParGlisser = async (page, fichiers) => {
  const zone = page.getByRole("button", { name: "Choisir des fichiers à déposer" }).first();
  const dataTransfer = await page.evaluateHandle((liste) => {
    const transfert = new DataTransfer();
    for (const f of liste) transfert.items.add(new File([f.contenu], f.nom, { type: "application/pdf" }));
    return transfert;
  }, fichiers.map((f) => ({ nom: f.name, contenu: "%PDF-1.4\n%%EOF\n" })));
  await zone.dispatchEvent("drop", { dataTransfer });
};

// Le rattrapage de la CI (retries: 1) rejoue le test sur la même base : un essai précédent, même
// interrompu, a pu laisser ses supports et ses sections. L'enseignante les retire par l'interface,
// puis les sections vidées ; au premier passage, la classe est déjà vide et rien ne se passe.
// Tant qu'un menu ou une fenêtre se ferme, MUI cache le reste de la page (aria-hidden) : on attend leur
// départ avant de compter les boutons, sinon le compte vaut 0 trop tôt.
const viderClasse = async (page) => {
  const sections = page.getByRole("button", { name: /^Actions pour la section / });
  const supports = page.getByRole("button", { name: /^Actions pour (?!la section )/ });
  await expect(page.getByText("Aucun support dans cette classe").or(sections.first())).toBeVisible({ timeout: 20_000 });
  const retirerTous = async (boutons, action, confirmation) => {
    for (let n = await boutons.count(); n > 0; n -= 1) {
      await boutons.first().click();
      await page.getByRole("menuitem", { name: action, exact: true }).click();
      await page.getByRole("dialog").getByRole("button", { name: confirmation, exact: true }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.getByRole("menu")).toHaveCount(0);
      await expect(boutons).toHaveCount(n - 1);
    }
  };
  await retirerTous(supports, "Retirer", "Retirer");
  await retirerTous(sections, "Supprimer la section", "Supprimer");
};

test("espace de cours : l'enseignante dépose, l'étudiant consulte", async ({ browser }) => {
  // Deux comptes et la première compilation des pages par le site de développement
  test.setTimeout(240_000);
  const { enseignante, etudiants, motDePasse, seance } = lireDonnees();
  const prof = await browser.newPage();
  await seConnecter(prof, { email: enseignante.email, motDePasse, role: "enseignant" });

  // Mes classes → la carte de la classe : à toute heure, même la séance du jour finie
  await ouvrirClasse(prof, seance);
  await viderClasse(prof);
  await expect(prof.getByText("Aucun support dans cette classe")).toBeVisible({ timeout: 20_000 });
  await capturer(prof, "espace-vide");
  // COU-21 : classe vide, la zone de dépôt est là sans « Ajouter des supports »
  const zoneVide = prof.getByRole("button", { name: "Choisir des fichiers à déposer" });
  await expect(zoneVide).toBeVisible();
  await expect(prof.getByText("Les fichiers iront dans « Général ».")).toBeVisible();
  await expect(prof.getByText("Ils seront publiés pour la classe.")).toBeVisible();
  await expect(prof.getByRole("button", { name: "Ajouter des supports" })).toHaveCount(0);
  await expect(prof.getByRole("button", { name: "Nouvelle section" })).toBeVisible();
  await expect(prof.getByRole("button", { name: "Copier vers d’autres groupes" })).toHaveCount(0);
  await zoneVide.focus();
  await expect(zoneVide).toBeFocused();

  // Dépôt d'un fichier par la zone de dépôt (titre proposé : le nom du fichier)
  await prof.locator('input[type="file"]').setInputFiles(pdf("Chapitre_1-Introduction.pdf"));
  await expect(prof.getByRole("region", { name: "Bilan du dépôt" })).toBeVisible({ timeout: 15_000 });
  await expect(prof.getByRole("heading", { name: "Général" })).toBeVisible({ timeout: 15_000 });
  await expect(prof.getByText("Chapitre 1 Introduction")).toBeVisible({ timeout: 15_000 });

  // Sélection multiple au clavier, bilan, puis glisser-déposer
  await prof.getByRole("button", { name: "Choisir des fichiers à déposer" }).focus();
  await prof.locator('input[type="file"]').setInputFiles([pdf("Annexe_A.pdf"), pdf("Annexe_B.pdf")]);
  await expect(prof.getByRole("region", { name: "Bilan du dépôt" })).toBeVisible({ timeout: 15_000 });
  await expect(prof.getByText("Annexe A")).toBeVisible({ timeout: 15_000 });
  await expect(prof.getByText("Annexe B")).toBeVisible({ timeout: 15_000 });
  await deposerParGlisser(prof, [pdf("Annexe_C.pdf")]);
  await expect(prof.getByText("Annexe C")).toBeVisible({ timeout: 15_000 });

  // Limite horaire : le lot se met en pause, Reprendre relance le fichier resté en attente
  await prof.route("**/fichiers**", (route) => route.fulfill({ status: 429, json: { message: "Trop de dépôts pour cette heure." } }));
  await prof.locator('input[type="file"]').setInputFiles(pdf("Annexe_D.pdf"));
  await expect(prof.getByText("Le lot est en pause.")).toBeVisible({ timeout: 10_000 });
  await expect(prof.getByRole("button", { name: "Reprendre" })).toBeVisible();
  await prof.unroute("**/fichiers**");
  await prof.getByRole("button", { name: "Reprendre" }).click();
  await expect(prof.getByText("Annexe D")).toBeVisible({ timeout: 15_000 });

  // Brouillon : invisible pour l'étudiant
  await prof.getByRole("button", { name: "Garder en brouillon" }).click();
  await expect(prof.getByText("Ils resteront en brouillon. Les étudiants ne les verront pas.")).toBeVisible();
  await prof.locator('input[type="file"]').setInputFiles(pdf("Notes_brouillon.pdf"));
  await expect(prof.getByText("Notes brouillon")).toBeVisible({ timeout: 15_000 });
  await prof.getByRole("button", { name: "Publier les fichiers" }).click();

  // Un lien, puis une nouvelle section
  await prof.getByRole("button", { name: "Ajouter un lien" }).click();
  await prof.getByRole("textbox", { name: "Adresse" }).fill("https://cyber.gouv.fr/la-directive-nis-2");
  await prof.getByRole("textbox", { name: "Titre (facultatif)" }).fill("La directive NIS 2");
  await prof.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(prof.getByText("La directive NIS 2")).toBeVisible();
  await prof.getByRole("button", { name: "Nouvelle section" }).click();
  await prof.getByRole("textbox", { name: "Titre" }).fill("Semaine 2");
  await prof.getByRole("button", { name: "Créer" }).click();
  await expect(prof.getByRole("heading", { name: "Semaine 2" })).toBeVisible();

  // Nature et objectif d'une section (MOB-24) : écrits dans la même fenêtre que le titre, relus après rechargement
  await prof.getByRole("button", { name: "Actions pour la section Général" }).click();
  await prof.getByRole("menuitem", { name: "Modifier" }).click();
  await expect(prof.getByRole("dialog").getByRole("textbox", { name: "Titre" })).toHaveValue("Général");
  await prof.getByRole("combobox", { name: "Nature (facultative)" }).click();
  await prof.getByRole("option", { name: "Travaux pratiques" }).click();
  await prof.getByRole("textbox", { name: "Objectif (facultatif)" }).fill("Reconnaître les obligations de la directive.");
  await verifierAxe(prof);
  await prof.getByRole("button", { name: "Enregistrer" }).click();
  await expect(prof.getByRole("dialog")).toHaveCount(0);
  await prof.reload();
  await expect(prof.getByText("Reconnaître les obligations de la directive.")).toBeVisible({ timeout: 20_000 });
  await expect(prof.getByText("Travaux pratiques", { exact: true })).toBeVisible();

  // Copie des sections (MOB-24) : absente sans autre groupe ; avec un groupe que le prof ne gère pas, le refus du serveur se lit et le choix reste
  await expect(prof.getByRole("button", { name: "Copier vers d’autres groupes" })).toHaveCount(0);
  const [, idCours] = new URL(prof.url()).pathname.match(/mes-classes\/(\d+)\/(\d+)/);
  await prof.route("**/api/enseignants/mes-classes", async (route) => {
    const reponse = await route.fetch();
    await route.fulfill({ response: reponse, json: [...(await reponse.json()), { id_cours: Number(idCours), id_groupe: 99999999, nom_groupe: "Groupe voisin" }] });
  });
  await prof.reload();
  await prof.getByRole("button", { name: "Copier vers d’autres groupes" }).click();
  const copie = prof.getByRole("dialog");
  await expect(copie.getByRole("button", { name: "Copier les sections" })).toBeDisabled();
  await copie.getByRole("checkbox", { name: "Groupe voisin" }).press("Space");
  await verifierAxe(prof);
  await copie.getByRole("button", { name: "Copier les sections" }).click();
  await expect(copie.getByText("Classe introuvable")).toBeVisible();
  await expect(copie.getByRole("checkbox", { name: "Groupe voisin" })).toBeChecked();
  await prof.route("**/sections/copie", (route) => route.fulfill({ json: { creees: 2, completees: 0, laissees: 1, groupes: [] } }));
  await copie.getByRole("button", { name: "Copier les sections" }).click();
  await expect(prof.getByText("Copie terminée. Sections créées : 2. Sections complétées : 0. Sections cachées ici, déjà visibles dans un autre groupe et laissées telles quelles : 1.")).toBeVisible();
  await expect(copie).toHaveCount(0);
  await prof.unroute("**/sections/copie");
  await prof.unroute("**/api/enseignants/mes-classes");

  // Un document de la Bibliothèque épinglé dans « Général », sans copie (lot E-9)
  await prof.getByRole("button", { name: "Depuis la Bibliothèque" }).first().click();
  await prof.getByRole("textbox", { name: "Rechercher un document" }).fill("OSI");
  await prof.getByRole("button", { name: "Ajouter Le modèle OSI à la section" }).click();
  await expect(prof.getByRole("dialog")).toHaveCount(0);
  await expect(prof.getByText("Le modèle OSI")).toBeVisible();

  // Le lien est masqué aux étudiants
  await prof.getByRole("button", { name: "Actions pour La directive NIS 2" }).click();
  await prof.getByRole("menuitem", { name: "Masquer aux étudiants" }).click();
  await expect(prof.getByText("Masqué", { exact: true })).toBeVisible();
  await capturer(prof, "espace-enseignant");

  // L'étudiant : Mes cours → la classe → le fichier, pas le lien masqué ni la section vide
  const etu = await browser.newPage();
  await seConnecter(etu, { email: etudiants[0].email, motDePasse, role: "etudiant" });
  await etu.goto("/mes-cours");
  await expect(etu.getByRole("link", { name: new RegExp(seance.cours) })).toBeVisible();
  await expect(etu.locator("main .MuiSkeleton-root")).toHaveCount(0);
  await verifierAxe(etu);
  await etu.getByRole("link", { name: new RegExp(seance.cours) }).click();
  await expect(etu.getByRole("tab", { name: "Flux", selected: true })).toBeVisible({ timeout: 20_000 });
  await expect(etu.getByText("Support : Chapitre 1 Introduction")).toBeVisible({ timeout: 20_000 });
  await expect(etu.getByText("Le modèle OSI")).toBeVisible();
  await expect(etu.getByText("Notes brouillon")).toHaveCount(0);
  await expect(etu.getByText("La directive NIS 2")).toHaveCount(0);
  await expect(etu.getByRole("heading", { name: "Semaine 2" })).toHaveCount(0);
  await expect(etu.getByRole("button", { name: /Actions pour/ })).toHaveCount(0);
  await capturer(etu, "espace-etudiant");
  await verifierAxe(etu);

  // « Travaux et devoirs » : les sections du prof ; l'onglet survit au rechargement, au clavier aussi
  await etu.getByRole("tab", { name: "Flux" }).focus();
  await etu.keyboard.press("ArrowRight");
  await etu.keyboard.press("Enter");
  await expect(etu).toHaveURL(/[?]onglet=travaux$/);
  await etu.reload();
  await expect(etu.getByRole("tab", { name: "Travaux et devoirs", selected: true })).toBeVisible({ timeout: 20_000 });
  await expect(etu.getByRole("heading", { name: "Général" })).toBeVisible();
  await expect(etu.getByText("Reconnaître les obligations de la directive.")).toBeVisible();
  await expect(etu.getByRole("heading", { name: "Semaine 2" })).toHaveCount(0);
  await verifierAxe(etu);
  await capturer(etu, "espace-etudiant-travaux");

  // 320 px : rien ne déborde, dans aucun des deux onglets (WCAG 1.4.10)
  const taille = etu.viewportSize();
  await etu.setViewportSize({ width: 320, height: 640 });
  for (const onglet of ["Travaux et devoirs", "Flux"]) {
    await etu.getByRole("tab", { name: onglet }).click();
    await expect(etu.getByText("Chapitre 1 Introduction")).toBeVisible();
    expect(await etu.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), onglet).toBe(true);
  }
  await etu.setViewportSize(taille);

  // Dates d'ouverture (lot EC-1) : le modèle OSI est programmé pour demain ; l'enseignante le voit
  // marqué « Ouvre le … », l'étudiant ne le voit plus jusqu'à ce que la date soit retirée
  const demain = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const dateOuverture = async (valeur) => {
    await prof.getByRole("button", { name: "Actions pour Le modèle OSI" }).click();
    await prof.getByRole("menuitem", { name: "Dates d’ouverture…" }).click();
    await prof.getByLabel("Visible à partir du").fill(valeur);
    await prof.getByRole("button", { name: "Enregistrer" }).click();
    await expect(prof.getByText("Dates enregistrées.")).toBeVisible();
  };
  await dateOuverture(demain);
  await expect(prof.getByText(/^Ouvre le /)).toBeVisible();
  await etu.reload();
  await expect(etu.getByText("Chapitre 1 Introduction")).toBeVisible({ timeout: 20_000 });
  await expect(etu.getByText("Le modèle OSI")).toHaveCount(0);
  await dateOuverture("");
  await expect(prof.getByText(/^Ouvre le /)).toHaveCount(0);
  await etu.reload();
  await expect(etu.getByText("Le modèle OSI")).toBeVisible({ timeout: 20_000 });

  // Ouvrir le fichier (BIB-07a, § 9 ter). La fausse Bibliothèque n'envoie aucun en-tête CORS : la page ne
  // peut pas lire le fichier et passe par le repli, un nouvel onglet sur le lien signé, sans lien vers la
  // page (opener). L'étudiant reste sur son cours. Le téléchargement par la page est couvert par
  // src/services/telechargementSupport.test.js et par la recette sur MinIO.
  const adresseCours = etu.url();
  const [onglet] = await Promise.all([etu.waitForEvent("popup"), etu.getByText("Chapitre 1 Introduction").click()]);
  await expect(onglet.getByText("Support : Chapitre 1 Introduction")).toBeVisible({ timeout: 10_000 });
  expect(await onglet.evaluate(() => window.opener === null)).toBe(true);
  expect(etu.url()).toBe(adresseCours);
  await expect(etu.getByText("Le modèle OSI")).toBeVisible();
});
