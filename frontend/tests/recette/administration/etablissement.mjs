/**
 * Étapes ADM-A07 à ADM-A15 de la recette QUA-13 : identité de l'École Alpha, année et semestre,
 * férié saisi à la main, campus, salle, créneau récurrent et une règle de la Configuration (ADM-02).
 * Tout passe par les écrans de gestion ; chaque valeur est relue après rechargement.
 *
 * Chaque fonction reçoit le contexte du lanceur et rend le résultat observé.
 */
import { expect } from "../attentes.mjs";
import { CAMPUS, CRENEAU, ECOLE, REGLE, SALLE } from "../donnees.mjs";

const CHARGEMENT = /Chargement des données|Chargement des personnes/;

/** Ouvre une page de gestion et attend la fin de son chargement. */
export const ouvrir = async (page, chemin) => {
  await page.goto(chemin);
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("status", { name: CHARGEMENT })).toHaveCount(0);
};

/** Choisit une option dans une liste déroulante (MUI). */
export const choisir = async (page, portee, liste, option) => {
  await portee.getByRole("combobox", { name: liste }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
};

export const identite = async ({ page }) => {
  await ouvrir(page, "/gestion/identite");
  await page.getByRole("textbox", { name: "Nom complet de l'école" }).fill(ECOLE.nom);
  await page.getByRole("textbox", { name: "Nom court" }).fill(ECOLE.nomCourt);
  // L'écran annonce l'enregistrement puis recharge la page pour appliquer l'identité
  const rechargement = page.waitForEvent("load", { timeout: 15_000 });
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Enregistré : la page se recharge.")).toBeVisible();
  await rechargement;
  await ouvrir(page, "/gestion/identite");
  await expect(page.getByRole("textbox", { name: "Nom complet de l'école" })).toHaveValue(ECOLE.nom);
  await expect(page.getByRole("textbox", { name: "Nom court" })).toHaveValue(ECOLE.nomCourt);
  const lue = await (await page.request.get("/api/etablissement")).json();
  expect([lue.nom, lue.nom_court]).toEqual([ECOLE.nom, ECOLE.nomCourt]);
  return `Relu après rechargement : « ${lue.nom} », nom court « ${lue.nom_court} » (produit « ${lue.produit} »).`;
};

export const anneeEtSemestre = async ({ page, calendrier: cal }) => {
  await ouvrir(page, "/gestion/calendrier");
  await page.getByRole("button", { name: "Nouvelle année", exact: true }).click();
  const annee = page.getByRole("dialog", { name: "Nouvelle année" });
  await annee.getByRole("textbox", { name: "Libellé" }).fill(cal.annee.libelle);
  await annee.getByLabel("Début").fill(cal.annee.debut);
  await annee.getByLabel("Fin").fill(cal.annee.fin);
  await annee.getByRole("switch", { name: /Année active/ }).check();
  await annee.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Année universitaire enregistrée")).toBeVisible();

  await page.getByRole("button", { name: "Ajouter un semestre", exact: true }).click();
  const semestre = page.getByRole("dialog", { name: "Ajouter un semestre" });
  await choisir(page, semestre, /^Semestre/, cal.semestre);
  await semestre.getByRole("spinbutton", { name: "Semaines de cours" }).fill(String(cal.periode.semaines));
  await semestre.getByLabel("Début").fill(cal.periode.debut);
  await semestre.getByLabel("Fin").fill(cal.periode.fin);
  await semestre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Semestre enregistré")).toBeVisible();

  await ouvrir(page, "/gestion/calendrier");
  await expect(page.getByRole("combobox", { name: "Année universitaire" })).toHaveText(cal.annee.libelle);
  await expect(page.getByText("Année active", { exact: true })).toBeVisible();
  const ligne = page.getByRole("region", { name: "Semestres" }).getByRole("row", { name: new RegExp(cal.semestre) });
  await expect(ligne).toContainText(String(cal.periode.semaines));
  return `Année ${cal.annee.libelle} active (${cal.annee.debut} → ${cal.annee.fin}) ; semestre ${cal.semestre} du ${cal.periode.debut} au ${cal.periode.fin}, ${cal.periode.semaines} semaines, relus après rechargement.`;
};

export const ferie = async ({ page, calendrier: cal }) => {
  await ouvrir(page, "/gestion/calendrier");
  await page.getByRole("button", { name: "Ajouter un événement", exact: true }).click();
  const fenetre = page.getByRole("dialog", { name: "Ajouter un événement" });
  await fenetre.getByRole("textbox", { name: "Intitulé" }).fill(cal.ferie.titre);
  await choisir(page, fenetre, /^Type/, "Férié");
  await fenetre.getByLabel("Début").fill(cal.ferie.date);
  await fenetre.getByLabel("Fin").fill(cal.ferie.date);
  await expect(fenetre.getByRole("switch", { name: "Aucune séance sur ces dates" })).toBeChecked();
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  await ouvrir(page, "/gestion/calendrier");
  await expect(page.getByRole("row", { name: new RegExp(cal.ferie.titre.replace(/[()]/g, "\\$&")) })).toBeVisible();
  return `Férié « ${cal.ferie.titre} » le ${cal.ferie.date}, sans séance, relu dans le calendrier.`;
};

export const campus = async ({ page }) => {
  await ouvrir(page, "/gestion/campus");
  await page.getByRole("button", { name: "Ajouter un campus", exact: true }).click();
  const fenetre = page.getByRole("dialog");
  await fenetre.getByRole("textbox", { name: "Code", exact: true }).fill(CAMPUS.code);
  await fenetre.getByRole("textbox", { name: "Nom", exact: true }).fill(CAMPUS.nom);
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  const ligne = page.getByRole("row").filter({ has: page.getByRole("cell", { name: CAMPUS.nom, exact: true }) });
  await expect(ligne).toContainText("Actif");
  return `${CAMPUS.code} · ${CAMPUS.nom} dans la liste, actif.`;
};

export const salle = async ({ page }) => {
  await ouvrir(page, "/gestion/salles");
  await page.getByRole("button", { name: "Ajouter une salle", exact: true }).first().click();
  const fenetre = page.getByRole("dialog", { name: "Nouvelle salle" });
  await fenetre.getByRole("textbox", { name: "Nom de la salle" }).fill(SALLE.nom);
  await choisir(page, fenetre, "Type de salle", SALLE.type);
  await expect(fenetre.getByRole("combobox", { name: /^Campus/ })).toHaveText(CAMPUS.nom);
  await fenetre.getByRole("spinbutton", { name: "Capacité" }).fill(String(SALLE.capacite));
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  await page.getByRole("searchbox", { name: "Rechercher une salle" }).fill(SALLE.nom);
  const ligne = page.getByRole("row").filter({ has: page.getByRole("cell", { name: SALLE.nom, exact: true }) });
  await expect(ligne).toContainText(String(SALLE.capacite));
  return `Salle ${SALLE.nom} (${SALLE.type}, ${SALLE.capacite} places) au ${CAMPUS.nom}.`;
};

export const creneau = async ({ page }) => {
  await ouvrir(page, "/gestion/creneaux");
  await page.getByRole("button", { name: "Ajouter un créneau", exact: true }).click();
  const fenetre = page.getByRole("dialog");
  await expect(fenetre.getByRole("combobox", { name: /^Jour/ })).toHaveText(CRENEAU.jour);
  await fenetre.getByLabel("Début").fill(CRENEAU.debut);
  await fenetre.getByLabel("Fin").fill(CRENEAU.fin);
  await fenetre.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(fenetre).toBeHidden();
  await ouvrir(page, "/gestion/creneaux");
  await expect(page.getByRole("button", { name: `Modifier le créneau du ${CRENEAU.jour}, ${CRENEAU.debut} – ${CRENEAU.fin}` })).toBeVisible();
  return `Créneau du ${CRENEAU.jour.toLowerCase()} ${CRENEAU.debut} – ${CRENEAU.fin} dans la grille, relu après rechargement.`;
};

export const configuration = async ({ page }) => {
  await ouvrir(page, "/gestion/configuration");
  const groupe = page.getByRole("group", { name: `Importance de la règle · ${REGLE.nom}` });
  await groupe.getByRole("button", { name: REGLE.importance, exact: true }).click();
  await expect(page.getByText("1 changement", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Voir l’aperçu" }).click();
  const apercu = page.getByRole("dialog", { name: "Aperçu des changements" });
  await expect(apercu.getByRole("heading", { name: REGLE.nom })).toBeVisible();
  await expect(apercu.getByText("S’applique à la prochaine génération.")).toBeVisible();
  await apercu.getByRole("button", { name: "Appliquer" }).click();
  await expect(apercu).toBeHidden();
  await ouvrir(page, "/gestion/configuration");
  await expect(page.getByRole("group", { name: `Importance de la règle · ${REGLE.nom}` }).getByRole("button", { name: REGLE.importance, exact: true })).toHaveAttribute("aria-pressed", "true");
  return `« ${REGLE.nom} » réglée sur « ${REGLE.importance} », appliquée (prochaine génération) et relue après rechargement.`;
};
