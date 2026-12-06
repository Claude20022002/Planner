/**
 * Étapes ADM-A25 et ADM-A26 de la recette QUA-13 : action partagée de l'enseignant permanent,
 * jouée dans son propre contexte de navigateur. Il choisit son mot de passe (le provisoire donné par
 * l'administration) puis accepte le service proposé : la génération ne place que les services
 * acceptés par leur enseignant principal.
 *
 * Chaque fonction reçoit le contexte du lanceur et rend le résultat observé.
 */
import { expect } from "../attentes.mjs";
import { ENSEIGNANT, MODULE, PROMOTION } from "../donnees.mjs";
import { ouvrirEquipe } from "./referentiel.mjs";

export const premiereConnexionEnseignant = async ({ profils }) => {
  const { page } = profils.enseignant;
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Identifiant" }).fill(ENSEIGNANT.email);
  await page.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(ENSEIGNANT.motDePasseProvisoire);
  await page.getByRole("button", { name: "Connexion", exact: true }).click();
  await expect(page).toHaveURL(/\/changer-mot-de-passe$/);
  await expect(page.getByRole("heading", { name: "Choisissez votre mot de passe" })).toBeVisible();
  await page.getByRole("textbox", { name: "Mot de passe provisoire" }).fill(ENSEIGNANT.motDePasseProvisoire);
  await page.getByRole("textbox", { name: "Nouveau mot de passe", exact: true }).fill(ENSEIGNANT.motDePasse);
  await page.getByRole("textbox", { name: "Confirmer le nouveau mot de passe" }).fill(ENSEIGNANT.motDePasse);
  await page.getByRole("button", { name: "Enregistrer et continuer" }).click();
  await expect(page).toHaveURL(/\/dashboard\/enseignant$/);
  return "Page « Choisissez votre mot de passe » à la connexion ; mot de passe choisi, arrivée sur le tableau de bord de l'enseignant.";
};

export const accepterService = async ({ profils, page: admin, calendrier: cal }) => {
  const { page } = profils.enseignant;
  await page.goto("/mes-services");
  await expect(page.getByText("1 service à accepter")).toBeVisible();
  const service = page.getByRole("main");
  await expect(service.getByText(MODULE.intitule, { exact: true })).toBeVisible();
  await expect(service.getByText(PROMOTION.nom, { exact: true })).toBeVisible();
  await service.getByRole("button", { name: "Accepter" }).click();
  await expect(page.getByText("1 service à accepter")).toHaveCount(0);

  // Côté administration : l'équipe garde l'enseignant principal, sans la mention « À accepter »
  // (l'écran ne marque que les services en attente ou refusés)
  const equipe = await ouvrirEquipe(admin, cal);
  await expect(equipe.getByText(`${ENSEIGNANT.prenom} ${ENSEIGNANT.nom}`)).toBeVisible();
  await expect(equipe.getByText("Principal", { exact: true })).toBeVisible();
  await expect(equipe.getByText("À accepter", { exact: true })).toHaveCount(0);
  await admin.keyboard.press("Escape");
  return `Service « ${MODULE.intitule} · CM » accepté par ${ENSEIGNANT.prenom} ${ENSEIGNANT.nom} ; l'équipe, côté administration, n'affiche plus « À accepter ».`;
};
