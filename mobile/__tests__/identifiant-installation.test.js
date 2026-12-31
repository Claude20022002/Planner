// Rôle : l'identifiant d'installation vient du tirage du système, reste le même une fois gardé, et ne se tire pas autrement.
const mockTirer = jest.fn();
jest.mock('expo-modules-core', () => ({ uuid: { v4: () => mockTirer() } }));
const mockCoffre = new Map();
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'unlocked',
  getItemAsync: jest.fn(async (k) => mockCoffre.get(k) ?? null),
  setItemAsync: jest.fn(async (k, v) => void mockCoffre.set(k, v)),
  deleteItemAsync: jest.fn(async (k) => void mockCoffre.delete(k)),
}));

const { lireIdentifiantInstallation, oublierIdentifiantInstallation } = require('../src/auth/stockage');
const CLE = 'iplanner.installation';
// La règle du serveur : backend/services/presences/appareil.js
const ACCEPTE = /^[A-Za-z0-9_-]{16,64}$/;
// Un iPhone rend ses UUID en majuscules
const A = '0F8FAD5B-D9CB-469F-A165-70867728950E';
const B = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

beforeEach(() => {
  mockCoffre.clear();
  mockTirer.mockReset();
});

test('deux tirages du système, sans tirets, dans la longueur que le serveur accepte ; le même ensuite', async () => {
  mockTirer.mockReturnValueOnce(A).mockReturnValueOnce(B);
  const premier = await lireIdentifiantInstallation();
  expect(premier).toBe('0f8fad5bd9cb469fa16570867728950e7c9e6679742540de944be07fc1f90ae7');
  expect(premier).toMatch(ACCEPTE);
  expect(await lireIdentifiantInstallation()).toBe(premier);
  expect(mockTirer).toHaveBeenCalledTimes(2);
});

test('un identifiant déjà gardé, plus court, ne change pas', async () => {
  const ancien = 'ab'.repeat(24);
  mockCoffre.set(CLE, ancien);
  expect(await lireIdentifiantInstallation()).toBe(ancien);
  expect(mockTirer).not.toHaveBeenCalled();
  await oublierIdentifiantInstallation();
  mockTirer.mockReturnValueOnce(A).mockReturnValueOnce(B);
  expect(await lireIdentifiantInstallation()).not.toBe(ancien);
});

test('sans la source du système : une erreur, rien de gardé, et aucun tirage de secours', async () => {
  const secours = jest.spyOn(Math, 'random');
  mockTirer.mockImplementation(() => { throw new Error('absent'); });
  await expect(lireIdentifiantInstallation()).rejects.toThrow('absent');
  expect(secours).not.toHaveBeenCalled();
  expect(mockCoffre.has(CLE)).toBe(false);
  secours.mockRestore();
});
