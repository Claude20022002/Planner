/** Vérifie l’identité de l’école et le logo de fond sur le lanceur Applications. */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter } = require('./outils.cjs');
const logoHorloge = '/marque/planner-icone-horloge.svg';

test('la barre affiche le logo configuré puis le nom court si le logo est indisponible', async ({ page }) => {
  const { enseignante, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 390, height: 844 });
  await seConnecter(page, { email: enseignante.email, motDePasse, role: 'enseignant' });
  await page.route('**/api/etablissement', async (route) => {
    const response = await route.fetch();
    const identite = await response.json();
    await route.fulfill({
      response,
      json: { ...identite, nom: 'École de démonstration', nom_court: 'École démo', logo: { version: 1 } },
    });
  });
  const adresseLogo = /\/api\/etablissement\/logo\?v=1$/;
  await page.route(adresseLogo, (route) => route.fulfill({
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24"><rect width="48" height="24" fill="#1A2A6C"/></svg>',
  }));
  await page.evaluate(() => localStorage.removeItem('planner.ecole'));
  await page.goto('/applications');

  const barre = page.locator('header');
  const logo = barre.getByRole('img', { name: 'École de démonstration' });
  await expect(logo).toHaveAttribute('src', /\/etablissement\/logo\?v=1$/);
  await expect.poll(() => logo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(barre.getByRole('img', { name: 'Planner', exact: true })).toHaveCount(0);
  const planner = page.locator('[data-planner-fond]');
  await expect(planner).toHaveAttribute('src', logoHorloge);
  await expect.poll(() => planner.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);

  await page.unroute(adresseLogo);
  await page.route(adresseLogo, (route) => route.abort());
  await page.reload();
  await expect(barre.getByText('École démo', { exact: true })).toBeVisible();
});

test('le logo horloge reste en bas à gauche à 320 px et en arabe, en thème sombre', async ({ page }) => {
  const { admin, motDePasse } = lireDonnees();
  await page.setViewportSize({ width: 320, height: 800 });
  await seConnecter(page, { email: admin.email, motDePasse, role: 'admin' });
  await page.evaluate(() => {
    localStorage.setItem('hp.lang', 'ar');
    localStorage.setItem('themeMode', 'dark');
  });
  await page.goto('/applications');

  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const barre = page.locator('header');
  await expect(barre.getByRole('img', { name: 'Planner', exact: true })).toHaveCount(0);
  const planner = page.locator('[data-planner-fond]');
  await expect(planner).toHaveAttribute('src', logoHorloge);
  await expect(planner).toHaveAttribute('alt', '');
  await expect(planner).toHaveCSS('opacity', '0.09');
  const cadrePlanner = await planner.boundingBox();
  const cadreIllustration = await page.locator('[data-illustration-applications]').boundingBox();
  expect(cadrePlanner.x + cadrePlanner.width).toBeLessThan(cadreIllustration.x);
  expect(cadreIllustration.x + cadreIllustration.width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await barre.locator('a[href="/dashboard/admin"]').click();
  await expect(page).toHaveURL(/\/dashboard\/admin$/);
  await expect(planner).toHaveCount(0);
});
