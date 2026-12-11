/** Parcours du lanceur : recherche, navigation contextuelle et visibilité selon le rôle. */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter } = require('./outils.cjs');

async function verifierAccessibilite(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  });
  expect(violations, 'Violations WCAG A/AA sur le lanceur et sa barre').toEqual([]);
}

test('administration : chercher une rubrique, l’ouvrir et revenir', async ({ page }) => {
  const d = lireDonnees();
  await seConnecter(page, { email: d.admin.email, motDePasse: d.motDePasse, role: 'admin' });
  await page.goto('/applications');
  const recherche = page.getByRole('searchbox', { name: 'Rechercher une application ou une rubrique' });
  await recherche.fill('enseignants');
  const applications = page.getByRole('navigation', { name: 'Applications disponibles' });
  const personnes = applications.getByRole('heading', { name: 'Personnes', exact: true }).getByRole('link');
  await recherche.press('Tab');
  await expect(personnes).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(applications.getByRole('link').nth(1)).toBeFocused();
  await applications.getByRole('link', { name: 'Enseignants', exact: true }).click();
  await expect(page).toHaveURL(/\/gestion\/enseignants$/);
  await expect(page.getByRole('navigation', { name: 'Menu', exact: true }).getByText('Personnes', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Toutes les applications', exact: true }).last().click();
  await expect(page).toHaveURL(/\/applications$/);
  await recherche.fill('aucun-resultat');
  await expect(page.getByText('Aucune application ne correspond à votre recherche.')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer la recherche' }).click();
  await expect(recherche).toHaveValue('');
  await expect(recherche).toBeFocused();
});
test('étudiant : pas de gestion des personnes, accueil utilisable sur téléphone', async ({ page }) => {
  const d = lireDonnees();
  await page.setViewportSize({ width: 390, height: 844 });
  await seConnecter(page, { email: d.etudiants[0].email, motDePasse: d.motDePasse, role: 'etudiant' });
  await page.goto('/applications');
  const applications = page.getByRole('navigation', { name: 'Applications disponibles' });
  await expect(applications.getByRole('link', { name: 'Personnes', exact: true })).toHaveCount(0);
  await expect(applications.getByRole('heading', { name: 'Emploi du temps', exact: true }).getByRole('link')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await page.getByRole('searchbox').focus();
  await page.keyboard.type('quiz');
  await expect(applications.getByRole('link', { name: 'Quiz et jeux', exact: true })).toBeVisible();
});

test('administration à 1440 px : le clavier ouvre une tuile en anglais et en mode sombre', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.evaluate(() => {
    localStorage.setItem('hp.lang', 'en');
    localStorage.setItem('themeMode', 'dark');
  });
  await page.goto('/applications');
  await expect(page.getByRole('heading', { name: /^Hello(?:,|$)/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Your account' })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Available applications' });
  const personnes = nav.getByRole('link', { name: 'People', exact: true });
  await expect(personnes).toBeVisible();
  const fond = page.locator('[data-fond-applications]');
  await expect(fond).toHaveCSS('background-image', /radial-gradient/);
  const illustration = page.locator('[data-illustration-applications]');
  await expect(illustration).toHaveAttribute('alt', '');
  await expect(illustration).toHaveAttribute('fetchpriority', 'low');
  await expect.poll(() => illustration.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await verifierAccessibilite(page);
  await expect(nav.getByRole('list')).toHaveCSS('--colonnes-applications', '6');
  const tuiles = nav.locator('[data-tuile-application]');
  await expect(tuiles).toHaveCount(5);
  const premiere = await tuiles.first().boundingBox();
  const derniere = await tuiles.last().boundingBox();
  const axe = (premiere.x + derniere.x + derniere.width) / 2;
  expect(Math.abs(axe - 720)).toBeLessThan(1);

  const recherche = page.getByRole('searchbox');
  await recherche.fill('People');
  await expect(tuiles).toHaveCount(1);
  const resultat = await tuiles.first().boundingBox();
  expect(Math.abs(resultat.x + resultat.width / 2 - axe)).toBeLessThan(1);
  await recherche.press('Escape');
  await expect(recherche).toBeFocused();
  await expect(recherche).toHaveValue('');
  await expect(tuiles).toHaveCount(5);
  await recherche.press('Tab');
  await expect(nav.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(personnes).toBeFocused();
  await personnes.press('Enter');
  await expect(page).toHaveURL(/\/gestion\/utilisateurs$/);
  await expect(fond).toHaveCount(0);
  await expect(illustration).toHaveCount(0);
});

test('enseignant : grille à 390 px avec mouvement réduit et sans gestion des personnes', async ({ page }) => {
  const { enseignante, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seConnecter(page, { email: enseignante.email, motDePasse, role: 'enseignant' });
  await page.goto('/applications');
  const nav = page.getByRole('navigation', { name: 'Applications disponibles' });
  await expect(nav.getByRole('link', { name: 'Personnes', exact: true })).toHaveCount(0);
  const planning = nav.getByRole('link', { name: 'Emploi du temps', exact: true });
  await expect(planning).toBeVisible();
  await expect(page.locator('[data-fond-applications]')).toHaveCSS('background-image', /radial-gradient/);
  await verifierAccessibilite(page);
  await planning.hover();
  await planning.focus();
  const carre = planning.locator('[data-tuile-application]');
  await expect(carre).toHaveCSS('transform', 'none');
  await expect(carre.locator('img')).toHaveAttribute('alt', '');
  await expect(carre.locator('img')).toHaveJSProperty('complete', true)
  expect(await carre.locator('img').evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("administration à 390 px : Applications et Tableau de bord sont accessibles dans les deux sens", async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Identifiant" }).fill(admin.email);
  await page.getByRole("textbox", { name: "Mot de passe", exact: true }).fill(motDePasse);
  await page.getByRole("button", { name: "Connexion", exact: true }).click();
  await expect(page).toHaveURL(/\/applications$/);
  const nav = page.getByRole("navigation", { name: "Navigation de l’administration" });
  const barre = page.locator('header');
  await expect(barre.getByRole('heading', { name: 'Applications', exact: true })).toHaveCount(1);
  await expect(nav.getByRole('link')).toHaveCount(1);
  await expect(barre.getByRole('link', { name: 'Applications', exact: true })).toHaveCount(0);
  const recherche = page.getByRole('searchbox', { name: 'Rechercher une application ou une rubrique' });
  await expect(recherche).toHaveAttribute('placeholder', 'Application ou rubrique');
  await barre.getByRole('button', { name: 'Recherche globale', exact: true }).click();
  const rechercheGlobale = page.getByPlaceholder(/^Rechercher \(salles/);
  await expect(rechercheGlobale).toBeFocused();
  await page.mouse.click(5, 5);
  await expect(rechercheGlobale).toHaveCount(0);
  await nav.getByRole("link", { name: "Tableau de bord" }).click();
  await expect(page).toHaveURL(/\/dashboard\/admin$/);
  await expect(nav.getByRole('link')).toHaveCount(1);
  await expect(nav.getByRole('link', { name: 'Tableau de bord', exact: true })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await nav.getByRole("link", { name: "Applications", exact: true }).click();
  await expect(page).toHaveURL(/\/applications$/);
  const espaces = page.getByRole('button', { name: 'Changer d’espace' });
  await espaces.click();
  await expect(page.getByRole('navigation', { name: /^Espaces/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(espaces).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Notifications' }).click();
  await expect(page).toHaveURL(/\/notifications$/);
});

test('grille à trois colonnes en RTL : les flèches respectent le sens visuel et la rangée incomplète', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 700, height: 900 });
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.evaluate(() => localStorage.setItem('hp.lang', 'ar'));
  await page.goto('/applications');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('searchbox')).toHaveAttribute('placeholder', 'تطبيق أو قسم');
  const nav = page.getByRole('navigation', { name: 'التطبيقات المتاحة' });
  const liens = nav.getByRole('link');
  await expect(liens).toHaveCount(5);
  await expect(nav.getByRole('list')).toHaveCSS('--colonnes-applications', '3');
  expect((await liens.nth(0).boundingBox()).x).toBeGreaterThan((await liens.nth(1).boundingBox()).x);
  const tuiles = nav.locator('[data-tuile-application]');
  const debutRangee = await tuiles.nth(3).boundingBox();
  const finRangee = await tuiles.nth(4).boundingBox();
  expect(Math.abs((finRangee.x + debutRangee.x + debutRangee.width) / 2 - 350)).toBeLessThan(1);

  const recherche = page.getByRole('searchbox');
  await recherche.press('Tab');
  await expect(liens.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(liens.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(liens.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(liens.nth(3)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(liens.nth(4)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(liens.nth(4)).toBeFocused();
  await expect(nav.locator('a[tabindex="0"]')).toHaveCount(1);
});

test('320 px : la barre et les tuiles tiennent au toucher et avec un zoom de 200 % simulé', async ({ browser, baseURL }) => {
  const contexte = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, hasTouch: true });
  try {
    const page = await contexte.newPage();
    const { admin, motDePasse } = lireDonnees();
    await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
    await page.goto('/applications');
    const nav = page.getByRole('navigation', { name: 'Applications disponibles' });
    await expect(nav.getByRole('list')).toHaveCSS('--colonnes-applications', '1');
    const cibles = page.locator('header button, header a[href], main [data-lien-application], main input[type=search]');
    for (const commande of await cibles.all()) {
      const cadre = await commande.boundingBox();
      expect(cadre.width).toBeGreaterThanOrEqual(44);
      // Pour le champ de recherche, le contour de la commande englobe l’input.
      if (await commande.getAttribute('type') !== 'search') expect(cadre.height).toBeGreaterThanOrEqual(44);
    }
    const cadreRecherche = page.locator('main .MuiInputBase-root');
    await expect(cadreRecherche).toHaveCSS('min-block-size', '52px');
    const champ = await cadreRecherche.boundingBox();
    const loupe = await cadreRecherche.locator('.MuiInputAdornment-root svg').boundingBox();
    expect(Math.abs((champ.y + champ.height / 2) - (loupe.y + loupe.height / 2))).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const illustration = page.locator('[data-illustration-applications]');
    await expect(illustration).toBeVisible();
    const [cadreIllustration, cadreGrille] = await Promise.all([illustration.boundingBox(), nav.boundingBox()]);
    expect(cadreIllustration.y).toBeGreaterThanOrEqual(cadreGrille.y + cadreGrille.height);
    expect(cadreIllustration.x + cadreIllustration.width).toBeLessThanOrEqual(320);
    const compte = page.getByRole('button', { name: 'Votre compte' });
    await compte.tap();
    await expect(page.getByRole('button', { name: 'Se déconnecter' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(compte).toHaveAttribute('aria-expanded', 'false');

    await page.setViewportSize({ width: 640, height: 900 });
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    const recherche = page.getByRole('searchbox');
    await recherche.press('Tab');
    await expect(nav.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    const deuxieme = nav.getByRole('link').nth(1);
    await expect(deuxieme).toBeFocused();
    await expect(deuxieme).toHaveCSS('outline-style', 'solid');
    expect(await deuxieme.evaluate((lien) => {
      const cadre = lien.getBoundingClientRect();
      return cadre.top >= 0 && cadre.bottom <= window.innerHeight;
    })).toBe(true);
    expect(await page.evaluate(() => {
      const racine = document.documentElement;
      return racine.scrollWidth <= racine.clientWidth;
    })).toBe(true);
  } finally {
    await contexte.close();
  }
});

test('aucune application attribuée : le contact reste accessible depuis l’aide', async ({ page }) => {
  // Le catalogue par rôle actuel renvoie toujours des rubriques. Simuler une absence d’attribution.
  await page.route(/\/src\/components\/layouts\/navigation\.jsx(?:\?|$)/, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
        export const navigationFor = () => [];
        export const bottomTabsFor = () => [];
        export const cleDuTitre = () => 'applications.titre';
      `,
    }),
  );
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({ json: { user: { role: 'sans-application' } } }),
  );
  await page.goto('/applications');
  await expect(page.getByRole('status')).toContainText('Aucune application n’est disponible pour votre compte.');
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Applications disponibles' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Aide' }).click();
  await expect(page.getByRole('heading', { name: 'Aide', exact: true })).toBeVisible();
  await expect(page.getByText(/Contactez la scolarité/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Aide' })).toBeFocused();
});

test('la Bibliothèque provoque une navigation complète et le filtre fonctionne hors ligne', async ({ page, context }) => {
  const { enseignante, motDePasse } = lireDonnees();
  await seConnecter(page, { email: enseignante.email, motDePasse, role: 'enseignant' });
  await page.goto('/applications');
  const recherche = page.getByRole('searchbox');
  const nav = page.getByRole('navigation', { name: 'Applications disponibles' });
  await expect(nav.getByRole('heading', { name: 'Bibliothèque', exact: true })).toBeVisible();
  await context.setOffline(true);
  try {
    await recherche.fill('bibliotheque');
    await expect(nav.getByRole('link', { name: 'Bibliothèque', exact: true }).first()).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Personnes', exact: true })).toHaveCount(0);
  } finally {
    await context.setOffline(false);
  }
  await page.route('**/biblio/documents', (route) => route.fulfill({ body: 'Bibliothèque fictive' }));
  await Promise.all([
    page.waitForRequest((r) => r.url().endsWith('/biblio/documents') && r.isNavigationRequest()),
    nav.getByRole('heading', { name: 'Bibliothèque', exact: true }).getByRole('link').click(),
  ]);
  await expect(page).toHaveURL(/\/biblio\/documents$/);
});

test('le chargement différé du lanceur distingue attente et échec', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  const module = /\/(?:src\/pages\/Applications\.jsx|assets\/Applications-[\w-]+\.js)(?:\?|$)/;
  const attente = Promise.withResolvers();
  const echec = Promise.withResolvers();
  await page.route(module, async (route) => {
    attente.resolve();
    await echec.promise;
    await route.abort();
  });
  try {
    await page.goto('/applications', { waitUntil: 'domcontentloaded' });
    await attente.promise;
    await expect(page.locator('.MuiLinearProgress-root').and(page.getByRole('progressbar'))).toBeVisible();
  } finally {
    echec.resolve();
  }
  await expect(page.getByText("Quelque chose s'est mal passé")).toBeVisible();
  await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible();
});
