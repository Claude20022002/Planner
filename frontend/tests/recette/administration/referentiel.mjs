/**
 * Étapes ADM-A16 à ADM-A22 et ADM-A24 de la recette QUA-13 : filière, promotion, module et sa composante CM,
 * import de l'enseignant permanent et des étudiants (fichiers CSV produits au vol, déposés dans les
 * fenêtres d'import des écrans), enseignements de la période et équipe, mot de passe provisoire de l'enseignant. Les liens entre entités sont
 * relus dans les écrans.
 *
 * Chaque fonction reçoit le contexte du lanceur et rend le résultat observé.
 */
import { expect } from "../attentes.mjs";
import { csvEnseignants, csvEtudiants, ENSEIGNANT, ETUDIANTS, FILIERE, MODULE, PROMOTION } from "../donnees.mjs";
import { choisir, ouvrir } from "./etablissement.mjs";

const OPTION_FILIERE = new RegExp(`^${FILIERE.code} · `);

/** Choisit la filière de la recette dans le filtre « Filière » d'une page du référentiel. */
const filtrerFiliere = async (page) => {
  await page.getByRole("main").getByRole("combobox", { name: /^Filière(?: |$)/ }).click();
  await page.getByRole("option", { name: OPTION_FILIERE }).click();
};

const deposer = (fenetre, nom, contenu) => fenetre.locator('input[type="file"]').setInputFiles({ name: nom, mimeType: "text/csv", buffer: Buffer.from(contenu, "utf8") });

export const filiere = async ({ page }) => {
  await ouvrir(page, "/gestion/filieres");
  await page.getByRole("button", { name: "Ajouter une filière", exact: true }).click();
  const fenetre = page.getByRole("dialog", { name: "Ajouter une filière" });
  await fenetre.getByRole("textbox", { name: "Code", exact: true }).fill(FILIERE.code);
  await fenetre.getByRole("textbox", { name: "Intitulé", exact: true }).fill(FILIERE.intitule);
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  await expect(page.getByRole("cell", { name: `${FILIERE.code} · ${FILIERE.intitule}`, exact: true })).toBeVisible();
  return `Filière « ${FILIERE.code} · ${FILIERE.intitule} » dans la liste.`;
};

export const promotion = async ({ page, calendrier: cal, memo }) => {
  await ouvrir(page, "/gestion/groupes");
  await filtrerFiliere(page);
  await expect(page.getByRole("combobox", { name: "Année universitaire" })).toHaveText(`${cal.annee.libelle} (en cours)`);
  await page.getByRole("button", { name: "Nouvelle promotion", exact: true }).click();
  const fenetre = page.getByRole("dialog", { name: "Nouvelle promotion" });
  await fenetre.getByRole("textbox", { name: "Nom", exact: true }).fill(PROMOTION.nom);
  await fenetre.getByRole("textbox", { name: "Niveau", exact: true }).fill(PROMOTION.niveau);
  await fenetre.getByRole("spinbutton", { name: "Année d'études" }).fill(String(PROMOTION.annee));
  await fenetre.getByRole("spinbutton", { name: "Effectif" }).fill(String(PROMOTION.effectif));
  await expect(fenetre.getByRole("textbox", { name: "Année scolaire" })).toHaveValue(cal.annee.libelle);
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  await expect(page.getByRole("row", { name: new RegExp(`^${PROMOTION.nom}.*Groupe principal`) })).toBeVisible();
  const { data } = await (await page.request.get(`/api/groupes?annee_scolaire=${cal.annee.libelle}&limit=100`)).json();
  memo.groupe = data.find((g) => g.nom_groupe === PROMOTION.nom);
  expect(memo.groupe, "promotion relue par l'API").toBeTruthy();
  return `Promotion ${PROMOTION.nom} (${PROMOTION.effectif} étudiants, ${cal.annee.libelle}) dans les groupes de ${FILIERE.code}.`;
};

export const module = async ({ page, calendrier: cal }) => {
  await ouvrir(page, "/gestion/cours");
  await filtrerFiliere(page);
  await page.getByRole("button", { name: "Ajouter un module", exact: true }).click();
  const fenetre = page.getByRole("dialog", { name: "Ajouter un module" });
  await fenetre.getByRole("textbox", { name: "Code", exact: true }).fill(MODULE.code);
  await fenetre.getByRole("textbox", { name: "Intitulé", exact: true }).fill(MODULE.intitule);
  await expect(fenetre.getByRole("combobox", { name: /^Filière/ })).toHaveText(`${FILIERE.code} · ${FILIERE.intitule}`);
  await fenetre.getByRole("textbox", { name: "Niveau", exact: true }).fill(MODULE.niveau);
  await choisir(page, fenetre, /^Semestre/, cal.semestre);
  await expect(fenetre.getByRole("combobox", { name: /^Première composante/ })).toHaveText("CM");
  await fenetre.getByRole("spinbutton", { name: "Volume (heures)" }).fill(String(MODULE.volume));
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  await expect(page.getByRole("main").getByText(MODULE.intitule, { exact: true }).first()).toBeVisible();
  return `Module ${MODULE.code} · ${MODULE.intitule} (${cal.semestre}, CM de ${MODULE.volume} h) dans la maquette de ${FILIERE.code}.`;
};

export const enseignant = async ({ page }) => {
  await ouvrir(page, "/gestion/enseignants");
  await page.getByRole("button", { name: "Importer", exact: true }).click();
  const fenetre = page.getByRole("dialog", { name: "Importer des enseignants" });
  await deposer(fenetre, "enseignants.csv", csvEnseignants());
  await expect(fenetre.getByText("Lignes importées : 1 · en erreur : 0")).toBeVisible();
  await fenetre.getByRole("button", { name: "Fermer", exact: true }).click();
  await ouvrir(page, "/gestion/enseignants");
  const ligne = page.getByRole("row").filter({ hasText: ENSEIGNANT.nom });
  await expect(ligne).toContainText(ENSEIGNANT.prenom);
  await expect(ligne).toContainText("Permanent");
  return `Import d'une ligne ; fiche ${ENSEIGNANT.prenom} ${ENSEIGNANT.nom} dans la liste, statut Permanent.`;
};

export const etudiants = async ({ page }) => {
  await ouvrir(page, "/gestion/etudiants");
  await page.getByRole("button", { name: "Importer (Excel/CSV)", exact: true }).click();
  const fenetre = page.getByRole("dialog", { name: "Importer des étudiants" });
  await deposer(fenetre, "etudiants.csv", csvEtudiants());
  await expect(fenetre.getByText(`Lignes importées : ${ETUDIANTS.length} · en erreur : 0`)).toBeVisible();
  await fenetre.getByRole("button", { name: "Fermer", exact: true }).click();
  await ouvrir(page, "/gestion/etudiants");
  for (const e of ETUDIANTS) {
    const ligne = page.getByRole("row").filter({ hasText: e.nom });
    await expect(ligne).toContainText(PROMOTION.nom);
  }
  return `Lignes importées : ${ETUDIANTS.length}, en erreur : 0 ; ${ETUDIANTS.map((e) => `${e.prenom} ${e.nom}`).join(" et ")} rattachés à ${PROMOTION.nom}.`;
};

/** Ouvre la page Enseignements sur la période d'essai ; rend la ligne du CM de la recette. */
const ligneEnseignement = async (page, cal) => {
  await ouvrir(page, "/gestion/enseignements");
  await choisir(page, page.getByRole("main"), /^Période(?: |$)/, `${cal.annee.libelle} · ${cal.semestre}`);
  return page.getByRole("main").getByRole("row").filter({ hasText: MODULE.intitule }).first();
};

/** Ouvre l'équipe pédagogique du CM de la recette (page Enseignements déjà sur la période). */
export const ouvrirEquipe = async (page, cal) => {
  await (await ligneEnseignement(page, cal)).getByRole("button", { name: `Équipe de ${MODULE.intitule}` }).click();
  return page.getByRole("dialog", { name: /^Équipe pédagogique/ });
};

export const enseignements = async ({ page, calendrier: cal }) => {
  await ligneEnseignement(page, cal);
  await page.getByRole("button", { name: "Générer depuis la maquette" }).click();
  await expect(page.getByText(/^Enseignements créés : 1 · /)).toBeVisible();
  const ligne = page.getByRole("main").getByRole("row").filter({ hasText: MODULE.intitule }).first();
  await expect(ligne).toContainText(PROMOTION.nom);
  await expect(ligne).toContainText("À pourvoir");
  const equipe = await ouvrirEquipe(page, cal);
  await equipe.getByRole("combobox", { name: "Enseignant" }).click();
  await page.getByRole("option", { name: new RegExp(`^${ENSEIGNANT.nom} ${ENSEIGNANT.prenom}`) }).click();
  await expect(equipe.getByRole("combobox", { name: /^Rôle/ })).toHaveText("Principal");
  await equipe.getByRole("button", { name: "Proposer" }).click();
  await expect(equipe.getByText(`${ENSEIGNANT.prenom} ${ENSEIGNANT.nom}`)).toBeVisible();
  await expect(equipe.getByText("Principal", { exact: true })).toBeVisible();
  await expect(equipe.getByText("À accepter", { exact: true })).toBeVisible();
  return `Enseignements créés : 1 ; « ${MODULE.intitule} · CM » pour ${PROMOTION.nom}, ${ENSEIGNANT.prenom} ${ENSEIGNANT.nom} proposé principal, « À accepter ».`;
};

export const motDePasseProvisoire = async ({ page }) => {
  await ouvrir(page, "/gestion/utilisateurs");
  await page.getByRole("button", { name: `Modifier ${ENSEIGNANT.prenom} ${ENSEIGNANT.nom}` }).click();
  const fenetre = page.getByRole("dialog", { name: "Modifier l’utilisateur" });
  await expect(fenetre.getByRole("combobox", { name: /^Rôle/ })).toHaveText("Enseignant");
  await fenetre.getByRole("textbox", { name: /^Nouveau mot de passe provisoire/ }).fill(ENSEIGNANT.motDePasseProvisoire);
  await fenetre.getByRole("button", { name: "Modifier", exact: true }).click();
  await expect(page.getByText("Utilisateur modifié.")).toBeVisible();
  return `« Utilisateur modifié. » : mot de passe provisoire donné à ${ENSEIGNANT.prenom} ${ENSEIGNANT.nom}, à changer à sa prochaine connexion.`;
};
