/** Parcours du clavier et du filtre du lanceur, en français et en droite à gauche. */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter } = require('./outils.cjs');

test('administration : chercher une rubrique, l’ouvrir et revenir', async ({ page }) => {
  const d = lireDonnees();
  await seConnecter(page, { email: d.admin.email, motDePasse: d.motDePasse, role: 'admin' });
  await page.goto('/applications');
  const recherche = page.getByRole('searchbox', { name: 'Rechercher une application ou une rubrique' });
  await recherche.fill('enseignants');
  const applications = page.getByRole('navigation', { name: 'Applications disponibles' });
  // Les enseignants sont une rubrique de Pédagogie (ADM-01 lot d)
  const pedagogie = applications.getByRole('heading', { name: 'Pédagogie', exact: true }).getByRole('link');
  await recherche.press('Tab');
  await expect(pedagogie).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(applications.getByRole('link').nth(1)).toBeFocused();
  await applications.getByRole('link', { name: 'Enseignants', exact: true }).click();
  await expect(page).toHaveURL(/\/gestion\/enseignants$/);
  await expect(page.getByRole('navigation', { name: 'Menu', exact: true }).getByText('Pédagogie', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Toutes les applications', exact: true }).last().click();
  await expect(page).toHaveURL(/\/applications$/);
  await recherche.fill('aucun-resultat');
  await expect(page.getByText('Aucune application ne correspond à votre recherche.')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer la recherche' }).click();
  await expect(recherche).toHaveValue('');
  await expect(recherche).toBeFocused();
});
test('grille à trois colonnes en RTL : les flèches respectent le sens visuel et les limites de ligne', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 700, height: 900 });
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.evaluate(() => localStorage.setItem('hp.lang', 'ar'));
  await page.goto('/applications');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('searchbox')).toHaveAttribute('placeholder', 'تطبيق أو قسم');
  const nav = page.getByRole('navigation', { name: 'التطبيقات المتاحة' });
  const liens = nav.getByRole('link');
  // Neuf applications pour le compte admin repris (huit rôles du personnel) : trois rangées pleines
  await expect(liens).toHaveCount(9);
  await expect(nav.getByRole('list')).toHaveCSS('--colonnes-applications', '3');
  expect((await liens.nth(0).boundingBox()).x).toBeGreaterThan((await liens.nth(1).boundingBox()).x);
  const tuiles = nav.locator('[data-tuile-application]');
  const debutRangee = await tuiles.nth(3).boundingBox();
  const finRangee = await tuiles.nth(5).boundingBox();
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
  await expect(liens.nth(5)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(liens.nth(5)).toBeFocused();
  await expect(nav.locator('a[tabindex="0"]')).toHaveCount(1);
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
    await expect(nav.getByRole('link', { name: 'Administration système', exact: true })).toHaveCount(0);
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
