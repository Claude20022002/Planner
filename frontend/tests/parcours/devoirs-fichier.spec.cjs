/**
 * Parcours des écrans de devoir fichier (COU-02, lot c).
 * Prêt à lancer quand les deux drapeaux sont allumés (site et serveur) et que Docker tourne.
 * Ce lot ne les allume pas. Sans la variable, le parcours est sauté.
 *   PARCOURS_DEVOIRS_FICHIER=1 npm run test:parcours -- tests/parcours/devoirs-fichier.spec.cjs
 * axe-core (WCAG A/AA) sur chaque écran : liste, fenêtre, devoir, des deux rôles (RI-14).
 */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter } = require('./outils.cjs');

const REGLES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function verifierAccessibilite(page, selecteur = 'main') {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async ({ selecteur, regles }) => {
    const { violations } = await window.axe.run(selecteur, { runOnly: { type: 'tag', values: regles } });
    return violations.map(({ id, nodes }) => ({ id, cibles: nodes.map(({ target }) => target) }));
  }, { selecteur, regles: REGLES });
  expect(violations, `Violations WCAG A/AA (${selecteur})`).toEqual([]);
}

test('devoirs fichier : chaque écran, des deux rôles, sans violation d’accessibilité', async ({ browser }) => {
  test.skip(!process.env.PARCOURS_DEVOIRS_FICHIER, 'Drapeau éteint. Le parcours complet demande les deux drapeaux allumés et Docker (MySQL).');
  test.setTimeout(120_000);
  const { enseignante, etudiants, motDePasse } = lireDonnees();

  const prof = await browser.newPage();
  await seConnecter(prof, { email: enseignante.email, motDePasse, role: 'enseignant' });
  await prof.goto('/jeux');
  await expect(prof.getByRole('heading', { name: 'Devoirs à rendre' })).toBeVisible();
  await expect(prof.getByRole('button', { name: 'Donner un devoir' })).toBeVisible();
  await verifierAccessibilite(prof);

  await prof.getByRole('button', { name: 'Donner un devoir' }).click();
  const dialogue = prof.getByRole('dialog', { name: 'Donner un devoir' });
  await expect(dialogue.getByLabel('Titre')).toBeVisible();
  await verifierAccessibilite(prof, '[role="dialog"]');
  await dialogue.getByLabel('Titre').fill('Dossier 2099');
  await dialogue.getByLabel('Consignes').fill('Rendre un PDF.');
  await dialogue.getByRole('button', { name: 'Donner un devoir' }).click();
  await expect(prof.getByRole('heading', { name: 'Dossier 2099' })).toBeVisible();
  await prof.getByRole('button', { name: 'Ouvrir' }).click();
  await expect(prof.getByRole('heading', { level: 1, name: 'Dossier 2099' })).toBeVisible();
  await expect(prof.getByRole('heading', { name: 'Consignes' })).toBeVisible();
  await verifierAccessibilite(prof);

  const eleve = await browser.newPage();
  await seConnecter(eleve, { email: etudiants[0].email, motDePasse, role: 'etudiant' });
  // « À faire » est sa seule liste (COU-16) : l'ancienne adresse y mène, Quiz ne la montre plus
  await eleve.goto('/quiz');
  await expect(eleve.getByRole('main')).toBeVisible();
  await expect(eleve.getByText('Dossier 2099')).toHaveCount(0);
  await eleve.goto('/jeux/devoirs-fichier');
  await expect(eleve).toHaveURL(/\/mes-cours\/a-faire$/);
  await expect(eleve.getByRole('heading', { name: 'À rendre' })).toBeVisible();
  await verifierAccessibilite(eleve);
  await eleve.getByRole('link', { name: /Dossier 2099/ }).click();
  await expect(eleve.getByRole('heading', { level: 1, name: 'Dossier 2099' })).toBeVisible();
  await expect(eleve.getByText('Rendre un PDF.')).toBeVisible();
  await verifierAccessibilite(eleve);
  await eleve.getByRole('link', { name: 'Retour aux devoirs' }).click();
  await expect(eleve).toHaveURL(/\/mes-cours\/a-faire$/);
});
