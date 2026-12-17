/**
 * Offres gardées : sur le téléphone seulement, relues après redémarrage.
 * Une offre qui n'est plus publiée ne casse pas la liste.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PREFIXE } from '../src/cache';
import { CLE_GARDEES, definirGardee, filtrerGardees, lireGardees } from '../src/stage/offresGardees';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

test('garder, relire après redémarrage, puis retirer', async () => {
  await AsyncStorage.clear();
  expect(CLE_GARDEES.startsWith(PREFIXE)).toBe(true);
  expect(await definirGardee(4, true)).toEqual([4]);
  expect(await definirGardee(4, true)).toEqual([4]);
  expect(await lireGardees()).toEqual([4]);
  expect(await definirGardee(8, true)).toEqual([4, 8]);
  expect(await definirGardee(4, false)).toEqual([8]);
  expect(await lireGardees()).toEqual([8]);
  expect(await definirGardee('abc', true)).toEqual([8]);
});

test('une offre gardée qui n’est plus publiée ne casse rien', () => {
  expect(filtrerGardees([{ id: 1, titre: 'Publiée' }], [1, 99], true)).toEqual([{ id: 1, titre: 'Publiée' }]);
  expect(filtrerGardees([{ id: 1 }], [99], true)).toEqual([]);
  expect(filtrerGardees(undefined, [99], true)).toEqual([]);
  expect(filtrerGardees([{ id: 1 }], [99], false)).toEqual([{ id: 1 }]);
});
