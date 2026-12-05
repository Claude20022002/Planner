/**
 * Étape ADM-A11 de la recette QUA-13 (ADM-11) : choisir la France comme pays des jours fériés dans
 * l'identité de l'école, puis faire ajouter ses fériés à l'année depuis le Calendrier. La relecture
 * se fait par l'écran et par l'API : le Jour de l'An est dans l'année, aucun férié n'est à confirmer,
 * aucun ne tombe dans la période d'essai (seul y reste celui saisi à la main en ADM-A10, qui prouve
 * en ADM-A28 qu'aucune séance n'est placée un jour férié) et les dates du semestre sont inchangées.
 *
 * La fonction reçoit le contexte du lanceur et rend le résultat observé.
 */
import { expect } from "../attentes.mjs";
import { PAYS_FERIES } from "../donnees.mjs";
import { choisir, ouvrir } from "./etablissement.mjs";

const lire = async (page, chemin) => {
  const reponse = await page.request.get(chemin);
  expect(reponse.ok(), `lecture de ${chemin.split("?")[0]} : ${reponse.status()}`).toBeTruthy();
  return reponse.json();
};

const semestreDe = async (page, cal) => {
  const annee = (await lire(page, "/api/calendrier/annees")).find((a) => a.libelle === cal.annee.libelle);
  expect(annee, `année ${cal.annee.libelle} relue par l'API`).toBeTruthy();
  const periode = (annee.periodes ?? []).find((p) => String(p.date_debut).startsWith(cal.periode.debut));
  return periode ? `${String(periode.date_debut).slice(0, 10)} → ${String(periode.date_fin).slice(0, 10)}` : "introuvable";
};

export const feriesDuPays = async ({ page, calendrier: cal }) => {
  const semestreAvant = await semestreDe(page, cal);

  // L'identité enregistrée, l'écran recharge la page (comme en ADM-A07)
  await ouvrir(page, "/gestion/identite");
  const pays = page.getByRole("combobox", { name: "Pays des jours fériés" });
  await expect(pays).toContainText("Aucun pays");
  await choisir(page, page.getByRole("main"), "Pays des jours fériés", PAYS_FERIES.nom);
  const rechargement = page.waitForEvent("load", { timeout: 15_000 });
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await expect(page.getByText("Enregistré : la page se recharge.")).toBeVisible();
  await rechargement;
  await ouvrir(page, "/gestion/identite");
  await expect(page.getByRole("combobox", { name: "Pays des jours fériés" })).toContainText(PAYS_FERIES.nom);

  await ouvrir(page, "/gestion/calendrier");
  await expect(page.getByRole("combobox", { name: "Année universitaire" })).toHaveText(cal.annee.libelle);
  await page.getByRole("button", { name: `Ajouter les fériés · ${PAYS_FERIES.nom}`, exact: true }).click();
  const bilan = page.getByText(/^Événements ajoutés : \d+, dont 0 à confirmer$/);
  await expect(bilan).toBeVisible();
  const ajoutes = Number((await bilan.textContent()).match(/\d+/)[0]);
  expect(ajoutes, "fériés ajoutés").toBeGreaterThan(0);

  const evenements = await lire(page, `/api/evenements?date_from=${cal.annee.debut}&date_to=${cal.annee.fin}`);
  const feries = evenements.filter((e) => e.type_evenement === "ferie");
  const jourDeLAn = `${cal.annee.fin.slice(0, 4)}-01-01`;
  const repere = feries.find((e) => e.titre === PAYS_FERIES.repere);
  expect(repere?.date_debut, `${PAYS_FERIES.repere} dans l'année`).toBe(jourDeLAn);
  expect(repere?.bloque_affectations, `${PAYS_FERIES.repere} sans séance`).toBe(true);
  await expect(page.getByRole("row", { name: new RegExp(PAYS_FERIES.repere) })).toBeVisible();

  // Dans la période d'essai, seul le férié saisi à la main (une autre semaine de référence pourrait
  // y faire entrer un férié du pays : la recette le signale ici plutôt qu'à la génération)
  const dansPeriode = feries.filter((e) => e.date_debut <= cal.periode.fin && e.date_fin >= cal.periode.debut).map((e) => `${e.titre} (${e.date_debut})`);
  expect(dansPeriode, "fériés dans la période d'essai").toEqual([`${cal.ferie.titre} (${cal.ferie.date})`]);
  const semestreApres = await semestreDe(page, cal);
  expect(semestreApres, "dates du semestre").toBe(semestreAvant);
  expect(semestreApres).toBe(`${cal.periode.debut} → ${cal.periode.fin}`);

  return `Pays « ${PAYS_FERIES.nom} » relu après rechargement ; « Événements ajoutés : ${ajoutes}, dont 0 à confirmer » ; ${PAYS_FERIES.repere} le ${jourDeLAn}, sans séance ; dans la période d'essai, seul « ${cal.ferie.titre} » (${cal.ferie.date}) ; semestre inchangé (${semestreApres}).`;
};
