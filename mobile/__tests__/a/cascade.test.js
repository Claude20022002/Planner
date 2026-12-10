// Rôle : la cascade du fil (A23 du plan mob-version-a.md) garde un pas de 40 ms et finit toujours
// dans les 320 ms de la charte, quel que soit le nombre d'éléments.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t) => t }, withDelay: (d, a) => a, withTiming: (v) => v }));

import { delaiCascade, PAS_CASCADE } from '../../src/a/cascade';
import { DUREE } from '../../src/a/style';

test('pas de 40 ms, dernière entrée finie dans duree-lente', () => {
  expect(PAS_CASCADE).toBeGreaterThanOrEqual(30);
  expect(PAS_CASCADE).toBeLessThanOrEqual(60);
  expect([0, 1, 2, 3].map(delaiCascade)).toEqual([0, 40, 80, 120]);
  for (const rang of [4, 10, 50]) expect(delaiCascade(rang) + DUREE.normale).toBeLessThanOrEqual(DUREE.lente);
  expect(delaiCascade(-1)).toBe(0);
});
