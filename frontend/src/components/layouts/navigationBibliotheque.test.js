// Les entrées de la Bibliothèque (S3) : l'ouverture par l'école et le droit du compte (ADM-01 lot d : catalogue).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { construireApplications } from '../applications/catalogue.js';
import { RUBRIQUES } from './navigation/rubriques.js';

test('l\'ouverture et le droit du compte déterminent les entrées Bibliothèque', () => {
  const lecture = '/bibliotheque/liens';
  const gestion = '/gestion/liens-ecole';
  const droit = 'bibliotheque.liens.ecrire';
  const chemins = (user) => construireApplications({ roles: ['direction'], ...user }, RUBRIQUES)
    .flatMap(({ rubriques }) => rubriques.map(({ path }) => path))
    .filter((path) => path === lecture || path === gestion);

  assert.deepEqual(chemins({ droits: [droit] }), []);
  assert.deepEqual(chemins({ bibliotheque_active: false, droits: [droit] }), []);
  assert.deepEqual(chemins({ bibliotheque_active: true, droits: [] }), [lecture]);
  assert.deepEqual(chemins({ bibliotheque_active: true, droits: [droit] }), [lecture, gestion]);
});
