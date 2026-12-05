/**
 * Parcours des écrans de devoir fichier (COU-02, lot b).
 * Il ne part pas avec la suite : le drapeau du site est éteint, et le parcours a besoin
 * du conteneur MySQL (Docker). Le lot c allumera le drapeau, puis :
 *   PARCOURS_DEVOIRS_FICHIER=1 npm run test:parcours -- tests/parcours/devoirs-fichier.spec.cjs
 */
const { test, expect } = require('@playwright/test');
const { lireDonnees, seConnecter } = require('./outils.cjs');

test('devoirs fichier : l’enseignant ouvre la liste et la fenêtre, l’étudiant ouvre la sienne', async ({ browser }) => {
  test.skip(!process.env.PARCOURS_DEVOIRS_FICHIER, 'Drapeau éteint. Le parcours complet demande Docker (MySQL).');
  test.setTimeout(120_000);
  const { enseignante, etudiants, motDePasse } = lireDonnees();

  const prof = await browser.newPage();
  await seConnecter(prof, { email: enseignante.email, motDePasse, role: 'enseignant' });
  await prof.goto('/jeux');
  await expect(prof.getByRole('heading', { name: 'Devoirs à rendre' })).toBeVisible();
  await prof.getByRole('button', { name: 'Donner un devoir' }).click();
  await expect(prof.getByRole('button', { name: 'Annuler' })).toBeVisible();
  await prof.getByRole('button', { name: 'Annuler' }).click();

  const eleve = await browser.newPage();
  await seConnecter(eleve, { email: etudiants[0].email, motDePasse, role: 'etudiant' });
  await eleve.goto('/quiz');
  await expect(eleve.getByRole('heading', { name: 'Devoirs à rendre' })).toBeVisible();
});
