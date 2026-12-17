// Recette VSC-08 : effectif, saisie et reprise, jury, publication et lecture privée.
const { test, expect } = require('@playwright/test');
const { lireDonnees } = require('./outils.cjs');

async function connecter(page, email, motDePasse) {
  await page.goto('/connexion');
  await page.getByRole('textbox', { name: 'Identifiant' }).fill(email);
  await page.getByRole('textbox', { name: 'Mot de passe', exact: true }).fill(motDePasse);
  await page.getByRole('button', { name: 'Connexion', exact: true }).click();
  await expect(page).toHaveURL(/\/applications$/);
}

async function choisirPersonne(page, libelle, nom, formulaire = page) {
  const saisie = formulaire.getByRole('combobox', { name: libelle });
  await saisie.fill(nom);
  await expect(page.getByRole('option', { name: nom, exact: true })).toBeVisible();
  await saisie.press('ArrowDown');
  await saisie.press('Enter');
  await expect(saisie).toHaveValue(nom);
}

async function choisirOption(champ, valeur) {
  await champ.selectOption(valeur);
  await expect(champ).toHaveValue(valeur, { timeout: 3_000 });
}

async function verifierAccessibilite(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => (await window.axe.run('main', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  })).violations.map(({ id }) => id));
  expect(violations).toEqual([]);
}

test('la scolarité rapproche, le correcteur remet, le jury publie et l’étudiant lit ses résultats', async ({ browser, baseURL }, infos) => {
  test.setTimeout(120_000);
  const { evaluations } = lireDonnees();
  const jeu = evaluations.essais[infos.retry];
  const { comptes, idContexte } = jeu;
  const contextes = [];
  const session = async (nom) => {
    const contexte = await browser.newContext({ baseURL });
    contexte.setDefaultTimeout(10_000);
    contexte.setDefaultNavigationTimeout(10_000);
    contextes.push(contexte);
    const page = await contexte.newPage();
    await connecter(page, comptes[nom], evaluations.motDePasse);
    return page;
  };
  const apiContexte = '/api/evaluations/contextes/' + idContexte;

  try {
    const scolarite = await session('scolarite');
    await scolarite.goto('/evaluations/gestion/' + idContexte);
    await scolarite.getByRole('button', { name: 'Rapprocher l’effectif' }).click();
    await expect(scolarite.getByText('L’effectif a été rapproché.')).toBeVisible();

    const responsable = await session('responsable');
    await responsable.goto('/evaluations/maquette/' + idContexte);
    await expect(responsable.getByText('Coefficient 1. Crédits 3.', { exact: true })).toBeVisible();
    await expect(responsable.getByText('Épreuve fictive · Barème : 20.', { exact: true })).toBeVisible();
    const formulaireMandat = responsable.getByRole('group', { name: 'Attribuer un mandat', exact: true });
    for (const groupe of [jeu.groupe, jeu.autreGroupe]) {
      await choisirPersonne(responsable, 'Rechercher un correcteur', jeu.noms.enseignant, formulaireMandat);
      await choisirOption(formulaireMandat.getByLabel('Groupe'), String(groupe));
      await choisirOption(formulaireMandat.getByLabel('Épreuve'), String(jeu.epreuve));
      const fin = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16);
      await formulaireMandat.getByLabel('Fin du mandat, à l’heure locale du poste').fill(fin);
      await formulaireMandat.getByRole('button', { name: 'Attribuer un mandat' }).click();
      await expect(formulaireMandat.getByRole('combobox', { name: 'Rechercher un correcteur' })).toHaveValue('');
    }
    await responsable.getByRole('button', { name: 'Ouvrir la saisie' }).click();
    await expect(responsable.getByText('Révision 1 · Saisie ouverte')).toBeVisible();

    const etudiant = await session('etudiant');
    await etudiant.goto('/mes-resultats');
    await expect(etudiant.getByText('Vous n’avez aucun résultat publié.')).toBeVisible();

    const enseignant = await session('enseignant');
    const ouvrirMandat = async (groupe) => {
      await enseignant.goto('/evaluations/saisie');
      const ligne = enseignant.getByRole('listitem').filter({ has: enseignant.getByText(groupe, { exact: true }) });
      await ligne.getByRole('link', { name: 'Épreuve fictive' }).press('Enter');
      return enseignant.getByRole('group', { name: 'Première tentative' });
    };
    let tentative = await ouvrirMandat(jeu.nomsGroupes[0]);
    await choisirOption(tentative.getByLabel('État de la note'), 'note');
    await tentative.getByLabel('Valeur de la note').fill('0');
    const [zero] = await Promise.all([
      enseignant.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes(apiContexte)),
      tentative.getByRole('button', { name: 'Enregistrer la note' }).press('Enter'),
    ]);
    expect(zero.ok()).toBeTruthy();
    expect(Number((await zero.json()).valeur)).toBe(0);
    await expect(tentative.getByText('La note a été enregistrée.')).toBeVisible();

    const modeleEcriture = '**' + apiContexte + '/mandats/*/notes/*';
    await enseignant.route(modeleEcriture, (route) => route.abort('failed'), { times: 1 });
    await tentative.getByLabel('Valeur de la note').fill('9.9999');
    await tentative.getByRole('button', { name: 'Enregistrer la note' }).click();
    const relire = tentative.getByRole('button', { name: 'Relire les données du serveur' });
    await expect(relire).toBeVisible();
    const [relecture] = await Promise.all([
      enseignant.waitForResponse((r) => r.request().method() === 'GET' && r.url().includes(apiContexte) && r.url().includes('/notes?')),
      relire.press('Enter'),
    ]);
    expect(relecture.ok()).toBeTruthy();
    expect(relecture.headers()['cache-control']).toBe('private, no-store');
    await expect(tentative.getByLabel('Valeur de la note')).toHaveValue(/^0(?:\.0+)?$/);
    await tentative.getByLabel('Valeur de la note').fill('9,9999');
    await tentative.getByRole('button', { name: 'Enregistrer la note' }).click();
    await expect(tentative.getByText('La note a été enregistrée.')).toBeVisible();
    expect(new URL(enseignant.url()).search).toBe('');
    expect(await enseignant.evaluate(() => {
      const valeurs = [...Object.values(localStorage), ...Object.values(sessionStorage)];
      return valeurs.some((v) => v.includes('9,9999') || v.includes('9.9999'));
    })).toBe(false);
    await verifierAccessibilite(enseignant);
    await enseignant.getByRole('button', { name: 'Remettre les notes' }).click();
    await expect(enseignant.getByText('Les notes du mandat ont été remises.').first()).toBeVisible();

    tentative = await ouvrirMandat(jeu.nomsGroupes[1]);
    await choisirOption(tentative.getByLabel('État de la note'), 'absent');
    await expect(tentative.getByLabel('Valeur de la note')).toHaveCount(0);
    await tentative.getByRole('button', { name: 'Enregistrer la note' }).click();
    await expect(tentative.getByText('La note a été enregistrée.')).toBeVisible();
    await enseignant.getByRole('button', { name: 'Remettre les notes' }).click();
    await expect(enseignant.getByText('Les notes du mandat ont été remises.').first()).toBeVisible();

    await responsable.getByRole('button', { name: 'Verrouiller la saisie' }).click();
    await expect(responsable.getByText('Révision 1 · Notes verrouillées')).toBeVisible();

    const jury = await session('direction');
    await jury.goto('/evaluations/jury/' + idContexte);
    await choisirPersonne(jury, 'Rechercher un membre du jury', jeu.noms.direction);
    await jury.getByRole('checkbox', { name: 'Autoriser la délibération' }).check();
    await jury.getByRole('checkbox', { name: 'Autoriser la publication' }).check();
    await jury.getByRole('button', { name: 'Désigner le membre' }).click();
    await expect(jury.getByText('Proche du seuil du module (10) : en dessous.')).toBeVisible();
    await choisirOption(jury.getByRole('group', { name: jeu.noms.etudiant, exact: true }).getByLabel('Décision du jury'), 'non_valide');
    await choisirOption(jury.getByRole('group', { name: jeu.noms.autre, exact: true }).getByLabel('Décision du jury'), 'ajourne');
    await jury.getByRole('button', { name: 'Valider les décisions' }).click();
    await jury.getByRole('checkbox', { name: 'Confirmer la publication des résultats de ce semestre.' }).check();
    await jury.getByRole('button', { name: 'Publier les résultats du semestre' }).click();
    await expect(jury.getByText('Les résultats de ce semestre ont été publiés.')).toBeVisible();

    await scolarite.reload();
    const ligneEtudiant = scolarite.getByRole('listitem').filter({
      has: scolarite.getByText('Étudiant nº ' + jeu.idEtudiant, { exact: true }),
    });
    const [releve] = await Promise.all([
      scolarite.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/documents/releves-academiques')),
      ligneEtudiant.getByRole('button', { name: 'Délivrer le relevé' }).click(),
    ]);
    expect(releve.status()).toBe(201);
    expect((await releve.json()).releve_academique.moyenne_semestre).toBe('10.00');
    await expect(ligneEtudiant.getByRole('button', { name: 'Imprimer le relevé' })).toBeVisible();

    await etudiant.reload();
    await etudiant.getByRole('link', { name: new RegExp('Semestre nº ' + idContexte + '$') }).click();
    await expect(etudiant.getByText('Moyenne du module : 10,00.')).toBeVisible();
    await expect(etudiant.getByText('Décision du jury : Non validé.')).toBeVisible();
    const lecture = await etudiant.request.get('/api/evaluations/mes-publications/' + idContexte, { timeout: 10_000 });
    expect(lecture.ok()).toBeTruthy();
    const resultat = await lecture.json();
    expect(resultat).not.toHaveProperty('alertes_seuil');
    expect(resultat).not.toHaveProperty('rang');
    expect(resultat.lignes_modules[0]).not.toHaveProperty('notes');
    await verifierAccessibilite(etudiant);
    await etudiant.setViewportSize({ width: 460, height: 760 });
    const contenu = etudiant.locator('main');
    await etudiant.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    expect(await contenu.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  } finally {
    for (const contexte of contextes) await contexte.close();
  }
});
