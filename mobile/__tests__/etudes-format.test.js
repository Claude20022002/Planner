/**
 * Formats des écrans Études : le mois s'affiche en toutes lettres, jamais sa clé brute.
 */
import { moisLibelle } from '../src/etudes/format';

test('moisLibelle : « novembre 2026 » en français, « November 2026 » en anglais', () => {
  expect(moisLibelle('2026-11', 'fr')).toMatch(/novembre 2026/i);
  expect(moisLibelle('2026-11', 'en-GB')).toMatch(/november 2026/i);
});

test('moisLibelle : une clé qui n’est pas un mois (« inconnu ») rend null, pour le libellé de repli', () => {
  expect(moisLibelle('inconnu', 'fr')).toBeNull();
  expect(moisLibelle('2026-11', 'fr')).not.toBe('2026-11');
});
