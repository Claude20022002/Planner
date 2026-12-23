// Parité des clés du catalogue de la Bibliothèque dans les trois langues.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ar, en, fr } from './liensEcole.js';

const cles = (catalogue) => Object.entries(catalogue).flatMap(([nom, valeur]) => {
  if (typeof valeur === 'string') {
    assert.ok(valeur.trim(), nom);
    return [nom];
  }
  return cles(valeur).map((cle) => `${nom}.${cle}`);
}).sort();

test('les liens de l’école offrent les mêmes libellés en français, anglais et arabe', () => {
  const reference = cles(fr);
  assert.ok(reference.includes('publics.enseignants'));
  assert.deepEqual(cles(en), reference);
  assert.deepEqual(cles(ar), reference);
});
