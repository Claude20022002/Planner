/**
 * Parcours « désactiver un compte » (plan multi-établissements, lot ME-17) : l'administration crée
 * un compte, le désactive avec un motif, le réactive, programme sa désactivation ; un enseignant qui
 * a des séances à venir ne se désactive qu'après le choix de les reporter (aperçu avant d'appliquer).
 * Le compte de l'essai est créé ici : les autres parcours partagent la base et gardent leurs comptes.
 */
const { test, expect } = require("@playwright/test");
const { lireDonnees, seConnecter, enTeteCsrf } = require("./outils.cjs");

test.setTimeout(120_000);

test("désactivation : motif, réactivation, programmation, et séances d'un enseignant à traiter", async ({ page }) => {
  const { admin, motDePasse, enseignante } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  await page.goto("/gestion/utilisateurs");

  // Un compte pour l'essai (administrateur : le formulaire n'en crée pas d'autre), nommé à chaque
  // essai : un essai rejoué (CI, retries: 1) ne bute pas sur le compte du précédent
  const identifiant = `depart.${Date.now().toString(36)}`;
  await page.getByRole("button", { name: "Ajouter un administrateur" }).first().click();
  const formulaire = page.getByRole("dialog", { name: "Nouvel utilisateur" });
  await formulaire.getByLabel("Nom", { exact: true }).fill("Essai");
  await formulaire.getByLabel("Prénom").fill("Départ");
  // L'identifiant est la clé de connexion (VSC-03) ; l'adresse reste facultative
  await formulaire.getByLabel("Identifiant").fill(identifiant);
  await formulaire.getByLabel("Email").fill(`${identifiant}@exemple.hestim.test`);
  await formulaire.getByRole("button", { name: "Créer" }).click();
  await expect(formulaire).toBeHidden({ timeout: 40_000 });

  // Corps non réindenté : #608 change les lignes de l'enseignante plus bas (à réindenter après sa fusion)
  try {
  const invitation = page.getByRole("dialog", { name: /Invitation de/ });
  if (await invitation.isVisible()) await invitation.getByRole("button", { name: "Fermer" }).click();

  // La ligne est trouvée par l'adresse, unique : un reste d'un essai précédent ne gêne pas
  const ligne = page.getByRole("row").filter({ hasText: `${identifiant}@` });
  await expect(ligne).toContainText("Actif");

  // Désactivation immédiate : le bouton n'agit qu'avec un motif
  await ligne.getByRole("button", { name: "Désactiver Départ Essai" }).click();
  const fenetre = page.getByRole("dialog", { name: /Désactiver Départ Essai/ });
  const valider = fenetre.getByRole("button", { name: "Désactiver", exact: true });
  await expect(valider).toBeDisabled();
  await fenetre.getByRole("combobox", { name: /Motif/ }).click();
  await page.getByRole("option", { name: "Fin de contrat" }).click();
  await expect(valider).toBeEnabled();
  await valider.click();
  await expect(page.getByText("Départ Essai est désactivé.")).toBeVisible();
  await expect(ligne).toContainText("Désactivé");

  // Anonymisation : irréversible, le bouton attend le nom du compte ou le mot ANONYMISER
  await ligne.getByRole("button", { name: "Anonymiser Départ Essai" }).click();
  const anonymiser = page.getByRole("dialog", { name: "Anonymiser le compte" });
  const confirmer = anonymiser.getByRole("button", { name: "Anonymiser", exact: true });
  await expect(confirmer).toBeDisabled();
  await anonymiser.getByRole("textbox").fill("ANONYMISE");
  await expect(confirmer).toBeDisabled();
  await anonymiser.getByRole("textbox").fill("anonymiser");
  await expect(confirmer).toBeEnabled();
  await anonymiser.getByRole("button", { name: "Annuler", exact: true }).click();
  await expect(anonymiser).toBeHidden();
  await expect(ligne).toContainText("Désactivé");

  // Réactivation : rien n'est perdu
  await ligne.getByRole("button", { name: "Réactiver Départ Essai" }).click();
  await expect(page.getByText("Départ Essai est réactivé")).toBeVisible();
  await expect(ligne).toContainText("Actif");

  // En lot : l'aperçu dit combien de comptes sont touchés, le bilan dit ce qui s'est passé, « Défaire » rétablit
  await ligne.getByRole("checkbox", { name: "Sélectionner Départ Essai" }).check();
  await page.getByRole("button", { name: "Désactiver la sélection (1)" }).click();
  const lot = page.getByRole("dialog", { name: "Désactiver 1 compte" });
  await expect(lot.getByText("1 compte sera désactivé.")).toBeVisible();
  await lot.getByRole("combobox", { name: /Motif/ }).click();
  await page.getByRole("option", { name: "Autre" }).click();
  await lot.getByRole("button", { name: "Désactiver", exact: true }).click();
  await expect(lot.getByText(/1 désactivé\(s\)/)).toBeVisible();
  await lot.getByRole("button", { name: "Défaire" }).click();
  await expect(lot.getByText(/Lot rétabli : 1 compte\(s\) réactivé\(s\)/)).toBeVisible();
  await lot.getByRole("button", { name: "Fermer" }).click();
  await expect(ligne).toContainText("Actif");

  // Désactivation programmée dans dix jours, avec préavis par défaut
  const dansDixJours = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
  await ligne.getByRole("button", { name: "Désactiver Départ Essai" }).click();
  await fenetre.getByRole("combobox", { name: /Motif/ }).click();
  await page.getByRole("option", { name: "Départ", exact: true }).click();
  await fenetre.getByLabel("Date d’effet").fill(dansDixJours);
  await expect(fenetre.getByRole("checkbox", { name: /Prévenir la personne/ })).toBeChecked();
  await fenetre.getByRole("button", { name: "Programmer la désactivation" }).click();
  await expect(ligne).toContainText("Désactivation le");

  // Un enseignant avec des séances à venir : l'aperçu les montre, le choix de les reporter est obligatoire
  // Plus de 50 comptes depuis les données du studio (EDT-09 E2) : la liste est paginée par le serveur
  // et sa recherche ne filtre que la page affichée ; on avance de page en page jusqu'à l'enseignante
  const listeUtilisateurs = () => page.waitForResponse((r) => r.url().includes("/api/users?") && r.request().method() === "GET");
  await page.getByRole("combobox", { name: /par page/i }).click();
  const tailleChargee = listeUtilisateurs();
  await page.getByRole("option", { name: "50" }).click();
  await tailleChargee;
  const prof = page.getByRole("row").filter({ hasText: enseignante.email });
  // Attente courte : les lignes s'affichent juste après la réponse du serveur
  const surCettePage = () => prof.waitFor({ state: "visible", timeout: 5_000 }).then(() => true, () => false);
  for (let pageSuivante = 0; pageSuivante < 5 && !(await surCettePage()); pageSuivante += 1) {
    const suivanteChargee = listeUtilisateurs();
    await page.getByRole("button", { name: /page suivante|next page/i }).click();
    await suivanteChargee;
  }
  await prof.getByRole("button", { name: `Désactiver ${enseignante.prenom} ${enseignante.nom}` }).click();
  const fenetreProf = page.getByRole("dialog", { name: new RegExp(`Désactiver ${enseignante.prenom}`) });
  await fenetreProf.getByRole("combobox", { name: /Motif/ }).click();
  await page.getByRole("option", { name: "Autre" }).click();
  await expect(fenetreProf.getByText(/séances? à venir/).first()).toBeVisible();
  const validerProf = fenetreProf.getByRole("button", { name: "Désactiver", exact: true });
  await expect(validerProf).toBeDisabled();
  await fenetreProf.getByRole("checkbox", { name: /Reporter/ }).check();
  await expect(validerProf).toBeEnabled();
  // On s'arrête là : reporter les séances casserait les parcours suivants
  await fenetreProf.getByRole("button", { name: "Annuler", exact: true }).click();
  await expect(prof).toContainText("Actif");
  } finally {
    // Ménage sans échec : le compte de l'essai, le plus récent, est sur la première page
    const reponse = await page.request.get("/api/users?limit=100", { headers: await enTeteCsrf(page) }).catch(() => null);
    const compte = reponse?.ok() ? (await reponse.json()).data?.find((u) => u.identifiant === identifiant) : null;
    if (compte) await page.request.delete(`/api/users/${compte.id_user}`, { headers: await enTeteCsrf(page) }).catch(() => {});
  }
});

test("désactivation d'un groupe entier : l'aperçu répond avant d'appliquer", async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  await page.goto("/gestion/groupes");
  // Une filière et une année qui ont des groupes : on prend le premier bouton proposé
  const bouton = page.getByRole("button", { name: /Désactiver les comptes de/ }).first();
  await expect(bouton).toBeVisible({ timeout: 20_000 });
  await bouton.click();
  const fenetre = page.getByRole("dialog", { name: /Désactiver les étudiants de/ });
  await expect(fenetre.getByText(/Tous les étudiants inscrits dans ce groupe/)).toBeVisible();
  const valider = fenetre.getByRole("button", { name: "Désactiver", exact: true });
  await expect(valider).toBeDisabled();
  // L'aperçu répond avant tout bouton : le nombre de comptes touchés, ou « Aucun compte visé » si le groupe n'a pas d'étudiant
  await expect(fenetre.getByText(/désactivés?\.$|Aucun compte visé/)).toBeVisible({ timeout: 20_000 });
  await fenetre.getByRole("button", { name: "Annuler" }).click();
  await expect(fenetre).toBeHidden();
});

test("désactivation d'un groupe, « Défaire » : un compte déjà désactivé avant le lot le reste", async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: "admin" });
  const appel = async (methode, chemin, data) => {
    const reponse = await page.request[methode](`/api${chemin}`, { headers: await enTeteCsrf(page), data });
    expect(reponse.ok(), `${chemin} : ${await reponse.text()}`).toBeTruthy();
    return reponse.json();
  };

  // Un groupe de GEN pour l'essai, nommé à chaque essai (un essai rejoué ne bute pas sur le précédent),
  // avec deux étudiants : « Parti » est désactivé avant le lot, « Reste » ne l'est pas
  const essai = Date.now().toString(36);
  const nom = `Essai ${essai}`;
  const { id_filiere } = (await appel("get", "/groupes?annee_scolaire=2026-2027&limit=100")).data.find((g) => g.nom_groupe === "4A GEN");
  const { groupe } = await appel("post", "/groupes", { nom_groupe: nom, niveau: "1ère année", annee: 1, effectif: 2, annee_scolaire: "2026-2027", type_groupe: "promotion", id_filiere });
  const etudiant = (prenom) => ({ nom: "Essai", prenom, email: `${prenom.toLowerCase()}.${essai}@exemple.hestim.test`, numero_etudiant: `${prenom[0]}${essai}`, niveau: "1A", id_groupe: groupe.id_groupe });
  const { success } = await appel("post", "/etudiants/import", { etudiants: [etudiant("Parti"), etudiant("Reste")] });
  const idDe = (prenom) => success.find((e) => e.user.prenom === prenom).id_user;
  await appel("post", `/users/${idDe("Parti")}/desactivation`, { motif: "depart" });

  try {
    await page.goto("/gestion/groupes");
    await page.getByRole("combobox", { name: "Filière" }).click();
    await page.getByRole("option", { name: /^GEN · / }).click();
    await page.getByRole("button", { name: `Désactiver les comptes de ${nom}` }).click();
    const fenetre = page.getByRole("dialog", { name: `Désactiver les étudiants de ${nom}` });
    await expect(fenetre.getByText("1 compte sera désactivé.")).toBeVisible({ timeout: 20_000 });
    await fenetre.getByRole("combobox", { name: /Motif/ }).click();
    await page.getByRole("option", { name: "Autre" }).click();
    await fenetre.getByRole("button", { name: "Désactiver", exact: true }).click();
    await expect(fenetre.getByText("1 désactivé(s), 0 programmé(s), 1 refusé(s).")).toBeVisible();

    // « Défaire » ne rétablit que le compte que le lot a désactivé
    await fenetre.getByRole("button", { name: "Défaire" }).click();
    await expect(fenetre.getByText(/Lot rétabli : 1 compte\(s\) réactivé\(s\)/)).toBeVisible();
    await fenetre.getByRole("button", { name: "Fermer" }).click();
    const actif = async (prenom) => { const r = await appel("get", `/users/${idDe(prenom)}`); return (r.user ?? r).actif; };
    expect(await actif("Reste")).toBe(true);
    expect(await actif("Parti")).toBe(false);
  } finally {
    // Ménage sans échec : le groupe ne se supprime qu'une fois vidé de ses étudiants
    for (const e of success) await page.request.delete(`/api/etudiants/${e.id_user}`, { headers: await enTeteCsrf(page) });
    await page.request.delete(`/api/groupes/${groupe.id_groupe}`, { headers: await enTeteCsrf(page) });
  }
});
