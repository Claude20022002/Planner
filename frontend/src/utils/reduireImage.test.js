/** Réduction d'une photo avant l'envoi d'un justificatif (VSC-03a, lot 3) : la géométrie et le choix de réduire. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POIDS_CIBLE, dimensionsCibles, doitReduire, reduireImage } from './reduireImage.js';

test('une photo large est ramenée à 1600 px, au même rapport', () => {
  assert.deepEqual(dimensionsCibles(4000, 3000), { largeur: 1600, hauteur: 1200 });
  assert.deepEqual(dimensionsCibles(3000, 4000), { largeur: 1600, hauteur: 2133 });
  assert.deepEqual(dimensionsCibles(1200, 800), { largeur: 1200, hauteur: 800 });
  assert.equal(dimensionsCibles(100000, 1).hauteur, 1);
});

test('seule une image plus lourde que 2 Mo se réduit ; un PDF ne se touche jamais', () => {
  assert.equal(doitReduire({ type: 'image/jpeg', size: 12 * 1024 * 1024 }), true);
  assert.equal(doitReduire({ type: 'image/png', size: POIDS_CIBLE }), false);
  assert.equal(doitReduire({ type: 'application/pdf', size: 12 * 1024 * 1024 }), false);
  assert.equal(doitReduire(null), false);
});

test('un fichier qui n\'a pas à être réduit est rendu tel quel', async () => {
  const pdf = { type: 'application/pdf', size: 3 * 1024 * 1024 };
  assert.equal(await reduireImage(pdf), pdf);
  const petite = { type: 'image/jpeg', size: 1000 };
  assert.equal(await reduireImage(petite), petite);
});
