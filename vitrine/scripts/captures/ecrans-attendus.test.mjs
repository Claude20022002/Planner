// Le script de captures s'arrête quand un écran attendu n'a pas été écrit.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ECRANS, cheminsAttendus, exigerEcrans } from './ecrans-attendus.mjs';

test('la liste complète des écrans passe', () => {
  exigerEcrans(new Set(cheminsAttendus()));
});

test('un fichier manquant arrête le script', () => {
  const presents = new Set(cheminsAttendus());
  presents.delete('appel-seance/fr-720.webp');
  assert.throws(() => exigerEcrans(presents), /appel-seance\/fr-720\.webp/);
});

test('sans option, les captures arabes ne sont pas attendues', () => {
  const chemins = cheminsAttendus();
  assert.equal(chemins.some((chemin) => chemin.includes('/ar-')), false);
  assert.equal(chemins.length, ECRANS.length * 2 * 2);
});

test('l\'option arabe rend les captures arabes obligatoires', () => {
  const langues = ['fr', 'en', 'ar'];
  const presents = new Set(cheminsAttendus(langues));
  presents.delete('appel-seance/ar-720.webp');
  assert.throws(() => exigerEcrans(presents, langues), /appel-seance\/ar-720\.webp/);
});
