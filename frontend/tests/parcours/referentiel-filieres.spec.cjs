/** Filières : recherche, reprise réseau et accès réservés à l’administration. */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter, enTeteCsrf } = require('./outils.cjs');

async function verifierAccessibilite(page, selecteur = 'main') {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async (selecteur) => {
    const { violations } = await window.axe.run(selecteur, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, selecteur);
  expect(violations, 'Violations WCAG A/AA dans ' + selecteur).toEqual([]);
}

for (const [largeur, langue, theme] of [
  [390, 'en', 'dark'],
  [1280, 'fr', 'light'],
]) {
  test(`Filières à ${largeur}px, ${langue}, ${theme}`, async ({ page }) => {
    const { admin, motDePasse } = lireDonnees();
    await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
    await page.setViewportSize({ width: largeur, height: 900 });
    await page.evaluate(
      ([langue, theme]) => {
        localStorage.setItem('hp.lang', langue);
        localStorage.setItem('themeMode', theme);
      },
      [langue, theme],
    );
    await page.goto('/gestion/filieres');
    const recherche = page.getByRole('searchbox', {
      name: langue === 'en' ? 'Search for a program' : 'Rechercher une filière',
    });
    await expect(recherche).toBeVisible();
    await expect(page.getByRole('status', { name: /Chargement des données|Loading data/ })).toHaveCount(0);
    await recherche.fill('aucune-filiere-uix-06b');
    await expect(page.getByText(langue === 'en' ? 'No results' : 'Aucun résultat', { exact: true })).toBeVisible();
    await recherche.fill('GEN');
    await verifierAccessibilite(page);
    const ajouter = langue === 'en' ? 'Add a program' : 'Ajouter une filière';
    await page.getByRole('button', { name: ajouter, exact: true }).click();
    const dialogue = page.getByRole('dialog');
    await expect(dialogue.getByRole('textbox', { name: 'Code', exact: true })).toBeVisible();
    // Le champ est déjà visible pendant le fondu, qui modifie le contraste mesuré par axe-core.
    await expect(page.locator('.MuiDialog-container').filter({ has: dialogue })).toHaveCSS('opacity', '1');
    await verifierAccessibilite(page, '[role="dialog"]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('Filières : réessayer réaffiche les données réellement reçues', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  const route = '**/api/filieres?*';
  await page.route(route, (panne) => panne.abort());
  await page.goto('/gestion/filieres');
  const reprendre = page.getByRole('button', { name: 'Réessayer', exact: true });
  await expect(reprendre).toBeVisible();
  await page.unroute(route);
  const relecture = page.waitForResponse((reponse) => new URL(reponse.url()).pathname === '/api/filieres' && reponse.ok());
  await reprendre.click();
  const { data } = await (await relecture).json();
  expect(data.length).toBeGreaterThan(0);
  await expect(page.getByRole('cell', { name: data[0].code_filiere + ' · ' + data[0].nom_filiere, exact: true })).toBeVisible();
});

for (const role of ['enseignant', 'etudiant']) {
  test('Référentiel : ' + role + ' sans responsabilité voit le message de refus', async ({ page }) => {
    // Les quatre routes peuvent être compilées à froid par Vite en CI.
    test.setTimeout(90_000);
    const { enseignante, etudiants, motDePasse } = lireDonnees();
    const compte = role === 'enseignant' ? enseignante : etudiants[0];
    await seConnecter(page, { email: compte.email, motDePasse, role });
    for (const chemin of ['filieres', 'groupes', 'cours', 'enseignements']) {
      await test.step('Accès refusé depuis ' + chemin, async () => {
        // ADM-01 lot d, Q4 : la page fermée garde son adresse et dit pourquoi, au lieu de renvoyer à la grille
        await page.goto('/gestion/' + chemin);
        await expect(page.getByRole('heading', { name: 'Vous n’avez pas accès à cette page', exact: true })).toBeVisible();
        await expect(page).toHaveURL(new RegExp('/gestion/' + chemin + '$'));
      });
    }
  });
}

// Les droits sont accordés et retirés par les vraies routes de l’administration.
test('Responsable : Filières refusé, une seule filière dans Groupes, Modules et Enseignements', async ({ page, browser, baseURL }) => {
  test.setTimeout(90_000);
  const { admin, enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  const filieres = await page.request.get('/api/filieres?limit=100');
  const enseignants = await page.request.get('/api/enseignants?limit=100');
  expect(filieres.ok() && enseignants.ok()).toBe(true);
  const programme = (await filieres.json()).data.find((f) => f.code_filiere === 'GEN');
  const prof = (await enseignants.json()).data.find((e) => e.user.email === enseignante.email);
  expect(programme).toBeTruthy();
  expect(prof).toBeTruthy();
  const url = '/api/filieres/' + programme.id_filiere + '/responsables';
  const headers = await enTeteCsrf(page);
  const contexte = await browser.newContext({ baseURL });
  try {
    const ajout = await page.request.post(url, { headers, data: { id_user: prof.id_user } });
    expect(ajout.ok()).toBe(true);
    const responsable = await contexte.newPage();
    await seConnecter(responsable, { email: enseignante.email, motDePasse, role: 'enseignant' });
    await responsable.goto('/gestion/filieres');
    await expect(responsable.getByRole('heading', { name: 'Vous n’avez pas accès à cette page', exact: true })).toBeVisible();
    for (const chemin of ['groupes', 'cours', 'enseignements']) {
      await test.step('Filière autorisée sur ' + chemin, async () => {
        await responsable.goto('/gestion/' + chemin);
        await expect(responsable).toHaveURL(new RegExp('/gestion/' + chemin + '$'));
        const selecteur = responsable.getByRole('combobox', { name: /^Filière(?: |$)/ });
        await expect(responsable.getByRole('status', { name: 'Chargement des données' })).toHaveCount(0);
        await selecteur.click();
        await expect(responsable.getByRole('option', { name: /^GEN · / })).toBeVisible();
        await expect(responsable.getByRole('option', { name: / · / })).toHaveCount(1);
        await responsable.keyboard.press('Escape');
      });
    }
  } finally {
    try {
      const retrait = await page.request.delete(url + '/' + prof.id_user, { headers });
      expect([200, 404]).toContain(retrait.status());
    } finally {
      await contexte.close();
    }
  }
});

test('Filières : état initial sans filière', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.route('**/api/filieres?*', (route) => route.fulfill({ json: { data: [] } }));
  await page.goto('/gestion/filieres');
  await expect(page.getByText('Aucun élément enregistré', { exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('button', { name: 'Ajouter', exact: true })).toBeVisible();
});

test('Filières : la recherche sans résultat ne masque pas la liste après effacement', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.goto('/gestion/filieres');
  const exemple = page.getByRole('cell', { name: /^GEN · / });
  await expect(exemple).toBeVisible();
  const recherche = page.getByRole('searchbox', { name: 'Rechercher une filière' });
  await recherche.fill('aucun-resultat-uix-06b');
  await expect(page.getByText('Aucun résultat', { exact: true })).toBeVisible();
  await expect(exemple).toHaveCount(0);
  await recherche.clear();
  await expect(exemple).toBeVisible();
});
