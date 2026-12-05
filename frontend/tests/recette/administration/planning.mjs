/**
 * Étapes ADM-A27 à ADM-A31 de la recette QUA-13 : génération de la période par le vrai solveur
 * depuis l'écran, vérification de chaque séance placée, version active, publication du mois
 * (« Publier et envoyer ») et relecture de l'EDT du mois publié. Même chemin que les parcours
 * generation.spec.cjs et publication.spec.cjs, sur les entités créées à l'écran par la recette.
 *
 * Chaque fonction reçoit le contexte du lanceur et rend le résultat observé.
 */
import { expect } from "../attentes.mjs";
import { CRENEAU, ENSEIGNANT, MODULE, PROMOTION, SALLE } from "../donnees.mjs";
import { choisir, ouvrir } from "./etablissement.mjs";

const ACTIVES = ["planifie", "confirme", "realise"];

/** Valeur d'un chiffre du rapport de génération, d'après son libellé. */
const chiffre = (page, libelle) => page.getByText(libelle, { exact: true }).locator("xpath=preceding-sibling::*[1]");

const lire = async (page, chemin) => {
  const reponse = await page.request.get(chemin);
  expect(reponse.ok(), `lecture de ${chemin.split("?")[0]} : ${reponse.status()}`).toBeTruthy();
  return reponse.json();
};

/** Séances actives de la promotion sur la période (liste paginée par 100). */
const seancesPromotion = async ({ page, memo, calendrier: cal }) => {
  const corps = await lire(page, `/api/affectations/groupe/${memo.groupe.id_groupe}?date_from=${cal.periode.debut}&date_to=${cal.periode.fin}&limit=100`);
  return (corps.data ?? corps).filter((s) => ACTIVES.includes(s.statut));
};

export const generer = async ({ page, calendrier: cal }) => {
  await ouvrir(page, "/gestion/generation-automatique");
  await choisir(page, page.getByRole("main"), /^Période/, `${cal.annee.libelle} · ${cal.semestre}`);
  await page.getByRole("button", { name: "Lancer la génération" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^(Préparation|Calcul|Placement)/ })).toBeVisible();
  const arreter = page.getByRole("button", { name: "Arrêter et garder" });
  await expect(arreter).toBeVisible();
  await expect(arreter).toBeHidden({ timeout: 240_000 });
  await expect(chiffre(page, "séances créées")).toHaveText(/^[1-9]\d*$/, { timeout: 60_000 });
  await expect(chiffre(page, "conflits")).toHaveText("0");
  const creees = (await chiffre(page, "séances créées").textContent()).trim();
  return `Rapport de génération : ${creees} séances créées, 0 conflit.`;
};

export const verifierSeances = async (contexte) => {
  const { page, memo, calendrier: cal } = contexte;
  const seances = await seancesPromotion(contexte);
  expect(seances.length, "séances de la promotion").toBeGreaterThan(0);
  const enseignants = await lire(page, "/api/enseignants?limit=100");
  const prof = (enseignants.data ?? enseignants).find((e) => e.user?.email === ENSEIGNANT.email);
  expect(prof, "enseignant importé, relu par l'API").toBeTruthy();
  for (const s of seances) {
    expect(s.cours?.code_cours, `module de la séance du ${s.date_seance}`).toBe(MODULE.code);
    expect(s.id_user_enseignant, `enseignant de la séance du ${s.date_seance}`).toBe(prof.id_user);
    expect(s.salle?.nom_salle, `salle de la séance du ${s.date_seance}`).toBe(SALLE.nom);
    expect(String(s.creneau?.heure_debut ?? "").slice(0, 5), `créneau de la séance du ${s.date_seance}`).toBe(CRENEAU.debut);
    expect(cal.lundis, `séance du ${s.date_seance} un lundi de la période`).toContain(s.date_seance);
    // Le férié saisi en ADM-A10, et ceux du pays qu'ADM-A11 aurait fait entrer dans la période
    for (const date of memo.feriesPeriode ?? [cal.ferie.date]) expect(s.date_seance, `aucune séance le jour férié du ${date}`).not.toBe(date);
  }
  memo.seances = seances.map((s) => s.id_affectation);

  // À l'écran : la classe générée, en tableau
  await page.getByRole("button", { name: "Explorer les emplois du temps" }).click();
  const explorer = page.getByRole("region", { name: "Emplois du temps générés" });
  await expect(explorer.getByText(/^Classe 1 sur \d+$/)).toBeVisible();
  await explorer.getByRole("button", { name: "Tableau" }).click();
  await expect(explorer.getByRole("row").filter({ hasText: MODULE.intitule }).first()).toContainText(SALLE.nom);
  const dates = seances.map((s) => s.date_seance).sort().join(", ");
  return `${seances.length} séance(s) de ${MODULE.code} pour ${PROMOTION.nom} : ${dates}, ${CRENEAU.debut}, salle ${SALLE.nom}, ${ENSEIGNANT.prenom} ${ENSEIGNANT.nom} ; aucune le ${cal.ferie.date} (férié). Visible dans l'exploration, en tableau.`;
};

export const versionActive = async ({ page }) => {
  await ouvrir(page, "/gestion/generation-automatique");
  await page.getByRole("tab", { name: "Versions" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Active" })).toHaveCount(1);
  return "Onglet Versions : une seule version active.";
};

const ouvrirMois = async ({ page, memo, calendrier: cal }) => {
  await ouvrir(page, `/emploi-du-temps/mensuel?groupe=${memo.groupe.id_groupe}&mois=${cal.mois}`);
  await expect(page.locator(".edt-document").first()).toBeVisible({ timeout: 30_000 });
};

const etatPublication = (page, memo, cal) => lire(page, `/api/agenda/edt-mensuel/etat?mois=${cal.mois}&id_filiere=${memo.groupe.id_filiere}`);

export const publier = async (contexte) => {
  const { page, memo, calendrier: cal } = contexte;
  await ouvrirMois(contexte);
  await page.getByRole("button", { name: "Publier et envoyer" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Publier et envoyer" }).click();
  await expect(page.getByText("Les étudiants voient la version à jour.")).toBeVisible({ timeout: 30_000 });
  const etat = await etatPublication(page, memo, cal);
  expect(etat.publie, "mois publié").toBe(true);
  return `Mois ${cal.mois} publié pour la filière (${etat.destinataires} destinataire(s) ; courriel coupé par la recette).`;
};

export const relireMoisPublie = async (contexte) => {
  const { page, memo, calendrier: cal } = contexte;
  await ouvrirMois(contexte);
  await expect(page.getByText("Les étudiants voient la version à jour.")).toBeVisible();
  await expect(page.getByText("Changements non publiés")).toHaveCount(0);
  const etat = await etatPublication(page, memo, cal);
  expect(etat.classes_a_republier, "classes à republier").toEqual([]);
  const document = page.locator(".edt-document").first();
  await expect(document).toContainText(MODULE.intitule);
  await expect(document).toContainText(SALLE.nom);
  await expect(document).toContainText(new RegExp(ENSEIGNANT.nom, "i"));
  const edt = await lire(page, `/api/emplois-du-temps/groupe/${memo.groupe.id_groupe}/mensuel?mois=${cal.mois}`);
  const vues = edt.semaines.flatMap((s) => s.jours).flatMap((j) => [...j.matin, ...j.apres_midi]).flatMap((c) => c.id_affectations ?? []);
  for (const id of memo.seances) expect(vues, `séance ${id} dans l'EDT du mois`).toContain(id);
  return `EDT du mois ${cal.mois} publié et à jour ; ${memo.seances.length} séance(s) générée(s) présente(s) : ${MODULE.intitule}, ${SALLE.nom}, ${ENSEIGNANT.nom}.`;
};
