/**
 * Parcours du critère d'EDT-02 (plan § 8) : passer à l'horaire de ramadan sur une période ne déplace que les
 * séances de cette période. L'administration déclare un Ramadan d'une semaine dans le calendrier ; l'aperçu
 * s'ouvre (5 séances changent, aucune hors de la période, 3 conflits, aucune place libre pour la séance à
 * déplacer) ; elle confirme. Une séance de la semaine prend l'horaire de ramadan dans l'emploi du temps du
 * groupe, celle de la semaine suivante garde le sien ; les séances hors de la période sont identiques avant
 * et après (date, créneau, salle, enseignant, statut). L'enseignant voit l'avis. Puis l'aperçu de la période
 * confirmée est relu en arabe (`dir="rtl"`, contrôle n° 13 des règles d'interface, capture jointe au rapport),
 * et au téléphone en anglais, où il passe axe-core. Données : donneesHoraires.mjs.
 */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter, enTeteCsrf } = require('./outils.cjs');

test.describe.configure({ mode: 'serial', timeout: 120_000 });

async function verifierAccessibilite(page, selecteur) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async (selecteur) => {
    const { violations } = await window.axe.run(selecteur, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, selecteur);
  expect(violations, 'Violations WCAG A/AA dans ' + selecteur).toEqual([]);
}

/** Les séances du groupe autour de la période, telles que l'emploi du temps du groupe les lit. */
const seancesDuGroupe = async (page, horaires) => {
  const reponse = await page.request.get(`/api/affectations/groupe/${horaires.groupe.id}?date_from=2027-06-28&date_to=2027-07-16`);
  expect(reponse.ok(), await reponse.text()).toBeTruthy();
  return (await reponse.json()).data;
};
const heures = (seances, id) => {
  const { creneau } = seances.find((s) => s.id_affectation === id);
  return `${creneau.heure_debut.slice(0, 5)}-${creneau.heure_fin.slice(0, 5)}`;
};
const horsPeriode = (seances, horaires) =>
  seances
    .filter((s) => horaires.horsPeriode.includes(s.id_affectation))
    .map(({ id_affectation, date_seance, id_creneau, id_salle, id_user_enseignant, statut }) => ({ id_affectation, date_seance, id_creneau, id_salle, id_user_enseignant, statut }));

/** Retire la période d'un essai précédent (relance de la CI sur la même base). */
const retirerPeriode = async (page, horaires) => {
  const liste = await (await page.request.get(`/api/evenements?date_from=${horaires.debut}&date_to=${horaires.fin}`)).json();
  for (const e of liste.filter((x) => x.titre === horaires.titre)) {
    const reponse = await page.request.delete(`/api/evenements/${e.id_evenement}`, { headers: await enTeteCsrf(page) });
    expect(reponse.ok(), await reponse.text()).toBeTruthy();
  }
};

test('déclarer un Ramadan d’une semaine, voir l’aperçu, confirmer : seules les séances de la période changent', async ({ page }) => {
  const { admin, motDePasse, horaires } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await retirerPeriode(page, horaires);
  const avant = await seancesDuGroupe(page, horaires);

  await page.goto('/gestion/calendrier');
  await expect(page.getByRole('status', { name: 'Chargement des données' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ajouter un événement', exact: true }).click();
  const fiche = page.getByRole('dialog', { name: 'Ajouter un événement' });
  await fiche.getByLabel('Intitulé').fill(horaires.titre);
  await fiche.getByRole('combobox', { name: 'Type' }).click();
  await page.getByRole('option', { name: 'Ramadan', exact: true }).click();
  // Portée établissement et non bloquante : ni « Concerne » ni la case « bloquant »
  await expect(fiche.getByText(/s’applique à tout l’établissement/)).toBeVisible();
  await expect(fiche.getByRole('combobox', { name: 'Concerne' })).toHaveCount(0);
  await expect(fiche.getByLabel('Aucune séance sur ces dates')).toHaveCount(0);
  await fiche.getByLabel('Début').fill(horaires.debut);
  await fiche.getByLabel('Fin').fill(horaires.fin);
  await fiche.getByRole('button', { name: 'Enregistrer', exact: true }).click();

  // L'aperçu s'ouvre : la période est à confirmer, rien n'a encore changé
  const apercu = page.getByRole('dialog', { name: `Horaires de « ${horaires.titre} »` });
  await expect(apercu.getByText('5 séances changent d’horaire')).toBeVisible({ timeout: 30_000 });
  await expect(apercu.getByText('Aucune séance hors de la période ne change')).toBeVisible();
  await expect(apercu.getByText('3 conflits créés')).toBeVisible();
  await expect(apercu.getByText(/^À confirmer/)).toBeVisible();
  expect(heures(await seancesDuGroupe(page, horaires), horaires.seanceSemaine)).toBe('09:00-10:30');
  await apercu.getByRole('button', { name: 'Proposer une place' }).click();
  await expect(apercu.getByRole('status').filter({ hasText: 'Aucune place libre ce jour-là' })).toBeVisible();
  // Avant la confirmation, l'aperçu est en lecture seule
  await expect(apercu.getByRole('checkbox')).toHaveCount(0);
  await verifierAccessibilite(page, '[role="dialog"]');

  await apercu.getByRole('button', { name: 'Confirmer la période' }).click();
  const question = page.getByRole('dialog', { name: `Confirmer « ${horaires.titre} » ?` });
  await expect(question).toContainText('5 séances prennent les heures de la période');
  await question.getByRole('button', { name: 'Confirmer et prévenir' }).click();
  await expect(page.getByText(/Période confirmée : 5 séances changent d’horaire\. Avis envoyés : 1\./)).toBeVisible({ timeout: 30_000 });
  await expect(apercu.getByText(/^Confirmée/)).toBeVisible();
  // Une fois confirmée, la séance à déplacer se traite
  await expect(apercu.getByRole('checkbox', { name: /Mettre « Mécanique .* à reprogrammer/ })).toBeVisible();
  await apercu.getByRole('button', { name: 'Fermer', exact: true }).click();

  const apres = await seancesDuGroupe(page, horaires);
  expect(heures(apres, horaires.seanceSemaine)).toBe('10:00-11:30');
  expect(heures(apres, horaires.seanceApres)).toBe('09:00-10:30');
  expect(horsPeriode(apres, horaires)).toEqual(horsPeriode(avant, horaires));
  expect(horsPeriode(apres, horaires)).toHaveLength(2);
});

test('l’enseignant voit l’avis de la période', async ({ page }) => {
  const { motDePasse, horaires } = lireDonnees();
  await seConnecter(page, { email: horaires.enseignant.email, motDePasse, role: 'enseignant' });
  await page.goto('/notifications');
  await expect(page.getByText('Horaires de la période').first()).toBeVisible();
  await expect(page.getByText(/l'horaire de ramadan s'applique/).first()).toBeVisible();
});

test('en arabe (dir="rtl") : l’aperçu de la période confirmée tient, les heures gardent leur sens', async ({ page }) => {
  const { admin, motDePasse, horaires } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.setViewportSize({ width: 1280, height: 900 });
  // L'arabe n'est pas encore au sélecteur de langue : la préférence le force pour la relecture RTL
  // (i18n/index.js) ; les textes d'EDT-02 restent en français, seule la direction change.
  await page.evaluate(() => localStorage.setItem('hp.lang', 'ar'));
  try {
    await page.goto('/gestion/calendrier');
    expect(await page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    // L'attente porte sur la ligne elle-même : « Chargement des données » est traduit par l'i18n, donc une
    // requête sur ce libellé ne correspond à rien en arabe et laisserait passer le chargement. À 1280 px la
    // liste est un tableau (`role=row`) : la fiche `listitem` n'existe qu'à la largeur d'un téléphone (run
    // 48086260655, où le clic attendait une fiche absente jusqu'au délai du test).
    const fiche = page.getByRole('row').filter({ hasText: horaires.titre });
    await expect(fiche).toBeVisible({ timeout: 30_000 });
    await fiche.getByRole('button', { name: 'Voir l’aperçu des horaires' }).click();
    const apercu = page.getByRole('dialog', { name: `Horaires de « ${horaires.titre} »` });
    await expect(apercu.getByText('5 séances changent d’horaire')).toBeVisible({ timeout: 30_000 });
    // La fenêtre suit le sens de la page ; un horaire, lui, ne s'inverse pas (§ 8.4)
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('[role="dialog"]')).direction)).toBe('rtl');
    await apercu.getByRole('button', { name: /Séances dont l’horaire change/ }).click();
    await expect(apercu.getByText('09:00–10:30 → 10:00–11:30').first()).toBeVisible();
    await verifierAccessibilite(page, '[role="dialog"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await test.info().attach('apercu-horaires-arabe', { body: await page.screenshot(), contentType: 'image/png' });
  } finally {
    // Le contexte est propre à chaque test : la remise en français est un confort, elle ne doit pas
    // remplacer l'erreur d'origine quand le test échoue (page déjà fermée après un dépassement de délai).
    await page.evaluate(() => localStorage.setItem('hp.lang', 'fr')).catch(() => {});
  }
});

test('au téléphone, en anglais : l’aperçu de la période confirmée est accessible, sans défilement horizontal', async ({ page }) => {
  const { admin, motDePasse, horaires } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.evaluate(() => localStorage.setItem('hp.lang', 'en'));
  try {
    await page.goto('/gestion/calendrier');
    // Même raison qu'en arabe : on attend la fiche de la période, pas un libellé de chargement traduit.
    const fiche = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: horaires.titre }) });
    await expect(fiche).toBeVisible({ timeout: 30_000 });
    await fiche.getByRole('button', { name: 'View the timetable preview' }).click();
    const apercu = page.getByRole('dialog', { name: `Timetable for “${horaires.titre}”` });
    await expect(apercu.getByText('5 sessions change time')).toBeVisible({ timeout: 30_000 });
    await expect(apercu.getByText(/^Confirmed/)).toBeVisible();
    await verifierAccessibilite(page, '[role="dialog"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await page.evaluate(() => localStorage.setItem('hp.lang', 'fr'));
    await retirerPeriode(page, horaires);
  }
});
