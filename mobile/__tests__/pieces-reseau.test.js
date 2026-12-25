// Rôle : pièces jointes sur données mobiles (avenant 6, lot 13i ; chef, 13 déc.) : d'office en Wi-Fi, à l'appui sinon ; réseau inconnu traité comme des données mobiles ; réglage du Compte éteint par défaut et gardé.
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
const mockReseau = { etat: null, panne: false };
jest.mock('expo-network', () => ({
  getNetworkStateAsync: async () => {
    if (mockReseau.panne) throw new Error('indisponible');
    return mockReseau.etat;
  },
}));

const { lireModeTelechargement, modeTelechargement } = require('../src/apercu/reseau');
const reglage = require('../src/ui/reglagePieces');

const reseau = (type, isConnected = type !== 'NONE' && type !== 'UNKNOWN') => ({ type, isConnected });

beforeEach(async () => {
  await AsyncStorage.clear();
  await reglage.changerReglagePieces(false);
  mockReseau.panne = false;
});

test.each([
  ['WIFI', 'auto', 'auto'],
  ['ETHERNET', 'auto', 'auto'],
  ['CELLULAR', 'appui', 'auto'],
  ['UNKNOWN', 'appui', 'auto'],
  ['VPN', 'appui', 'auto'],
  ['BLUETOOTH', 'appui', 'auto'],
  ['OTHER', 'appui', 'auto'],
  ['NONE', 'appui', 'appui'],
])('réseau %s : %s réglage éteint, %s réglage allumé', (type, eteint, allume) => {
  expect(modeTelechargement(reseau(type), false)).toBe(eteint);
  expect(modeTelechargement(reseau(type), true)).toBe(allume);
});

test('une lecture du réseau en échec compte comme un réseau inconnu', async () => {
  expect(modeTelechargement(null, false)).toBe('appui');
  expect(modeTelechargement(null, true)).toBe('auto');
  mockReseau.panne = true;
  expect(await lireModeTelechargement()).toBe('appui');
});

test('le mode suit le réseau lu et le réglage', async () => {
  mockReseau.etat = reseau('CELLULAR');
  expect(await lireModeTelechargement()).toBe('appui');
  await reglage.changerReglagePieces(true);
  expect(await lireModeTelechargement()).toBe('auto');
  mockReseau.etat = reseau('WIFI');
  await reglage.changerReglagePieces(false);
  expect(await lireModeTelechargement()).toBe('auto');
});

test('le réglage est éteint par défaut, gardé sur l’appareil et relu au démarrage', async () => {
  await AsyncStorage.clear();
  expect(await reglage.restaurerReglagePieces()).toBe(false);
  await reglage.changerReglagePieces(true);
  expect(await AsyncStorage.getItem(reglage.CLE_PIECES)).toBe('oui');
  await reglage.changerReglagePieces(false);
  await AsyncStorage.setItem(reglage.CLE_PIECES, 'oui');
  expect(await reglage.restaurerReglagePieces()).toBe(true);
  expect(reglage.toujoursTelecharger()).toBe(true);
  // La clé n'a pas le préfixe du cache de l'application : la déconnexion ne l'efface pas
  expect(reglage.CLE_PIECES.startsWith(require('../src/cache').PREFIXE)).toBe(false);
});
