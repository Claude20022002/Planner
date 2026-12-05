// Le script de captures s'arrête quand un écran attendu n'a pas été écrit.
import assert from 'node:assert/strict';
import test from 'node:test';
import { cheminsAttendus, exigerEcrans } from './ecrans-attendus.mjs';

test('la liste complète des écrans passe', () => {
  exigerEcrans(new Set(cheminsAttendus()));
});

test('un fichier manquant arrête le script', () => {
  const presents = new Set(cheminsAttendus());
  presents.delete('appel-seance/ar-720.webp');
  assert.throws(() => exigerEcrans(presents), /appel-seance\/ar-720\.webp/);
});
