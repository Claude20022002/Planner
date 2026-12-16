/**
 * Jetons rattachés à leur installation (MOB-07, étape 3) : jamais envoyés à une autre, effacés
 * sans être envoyés au démarrage, sessions d'avant MOB-07 gardées ; identifiant d'appareil
 * nouveau à chaque changement d'installation ; pas de changement d'installation connecté.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-secure-store', () => {
  const coffre = new Map();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'unlocked',
    getItemAsync: jest.fn(async (k) => coffre.get(k) ?? null),
    setItemAsync: jest.fn(async (k, v) => void coffre.set(k, v)),
    deleteItemAsync: jest.fn(async (k) => void coffre.delete(k)),
    __coffre: coffre,
  };
});

const A = 'https://a.test';
const B = 'https://b.test';
const reponse = (status, corps) => ({ status, ok: status >= 200 && status < 300, text: async () => JSON.stringify(corps) });

let client;
let config;
let installation;
let coffre;

// Un lancement de l'application : modules neufs, trousseau gardé
const lancer = async () => {
  jest.resetModules();
  process.env.EXPO_PUBLIC_API_URL = A;
  const SecureStore = require('expo-secure-store');
  SecureStore.__coffre.clear();
  coffre.forEach((v, k) => SecureStore.__coffre.set(k, v));
  coffre = SecureStore.__coffre;
  client = require('../src/api/client');
  config = require('../src/config');
  installation = require('../src/installation');
  await installation.lireInstallation();
  return client.chargerJetons();
};

const jetonsDans = (envois) => envois.filter(([, options]) => options.headers.Authorization || /acces|renouv/.test(options.body ?? ''));

beforeEach(async () => {
  coffre = new Map();
  await require('@react-native-async-storage/async-storage').clear();
  global.fetch = jest.fn(async () => reponse(200, { ok: true }));
});

test("les jetons sont enregistrés avec l'origine qui les a émis, et effacés avec elle", async () => {
  await lancer();
  await client.definirJetons({ acces: 'acces-a', renouvellement: 'renouv-a' });
  expect(coffre.get('iplanner.jeton_origine')).toBe(A);
  await client.definirJetons(null);
  expect(coffre.has('iplanner.jeton_origine')).toBe(false);
  expect(coffre.has('iplanner.jeton_acces')).toBe(false);
});

test("au démarrage, des jetons d'une autre installation sont effacés sans être envoyés", async () => {
  coffre = new Map([['iplanner.origine', B], ['iplanner.jeton_acces', 'acces-a'], ['iplanner.jeton_renouvellement', 'renouv-a'], ['iplanner.jeton_origine', A]]);
  await expect(lancer()).resolves.toBeNull();
  expect(coffre.has('iplanner.jeton_acces')).toBe(false);
  expect(coffre.has('iplanner.jeton_renouvellement')).toBe(false);
  await client.planner('/auth/me').catch(() => {});
  expect(fetch.mock.calls[0][0]).toBe(`${B}/api/auth/me`);
  expect(jetonsDans(fetch.mock.calls)).toEqual([]);
});

test("une session d'avant MOB-07 (jetons sans origine) est rattachée à l'adresse de la construction", async () => {
  coffre = new Map([['iplanner.jeton_acces', 'acces-a'], ['iplanner.jeton_renouvellement', 'renouv-a']]);
  await expect(lancer()).resolves.toMatchObject({ acces: 'acces-a', origine: A });
  expect(coffre.get('iplanner.jeton_origine')).toBe(A);
  await client.planner('/auth/me');
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer acces-a');
});

test("des jetons sans origine ne sont pas rattachés à une installation choisie ensuite", async () => {
  coffre = new Map([['iplanner.origine', B], ['iplanner.jeton_acces', 'acces-a'], ['iplanner.jeton_renouvellement', 'renouv-a']]);
  await expect(lancer()).resolves.toBeNull();
  expect(coffre.has('iplanner.jeton_acces')).toBe(false);
});

test("des jetons gardés en mémoire ne partent jamais vers une autre origine, ni par le renouvellement", async () => {
  await lancer();
  await client.definirJetons({ acces: 'acces-a', renouvellement: 'renouv-a' });
  config.definirOrigine(B);
  fetch.mockImplementation(async () => reponse(401, { code: 'TOKEN_EXPIRED' }));
  await client.planner('/auth/me').catch(() => {});
  await client.planner('/bibliotheque/documents').catch(() => {});
  expect(fetch.mock.calls.length).toBeGreaterThan(0);
  expect(fetch.mock.calls.every(([url]) => url.startsWith(`${B}/`))).toBe(true);
  expect(jetonsDans(fetch.mock.calls)).toEqual([]);
  expect(client.entetesAuthentifies()).toEqual({ 'X-Client': 'mobile' });
  expect(client.jetonsCourants()).toBeNull();
});

test("changer d'installation tire un nouvel identifiant d'appareil ; confirmer la même le garde", async () => {
  await lancer();
  const appareil = async () => {
    fetch.mockClear();
    await client.planner('/etat');
    return fetch.mock.calls[0][1].headers['X-Appareil'];
  };
  const premier = await appareil();
  expect(premier).toMatch(/^[0-9a-f]{48}$/);
  await installation.choisirInstallation(A);
  expect(await appareil()).toBe(premier);
  await installation.choisirInstallation(B);
  const second = await appareil();
  expect(second).toMatch(/^[0-9a-f]{48}$/);
  expect(second).not.toBe(premier);
});

test("on ne change pas d'installation avec une session ouverte", async () => {
  await lancer();
  await client.definirJetons({ acces: 'acces-a', renouvellement: 'renouv-a' });
  await expect(installation.choisirInstallation(B)).rejects.toThrow('déconnectez-vous');
  await expect(installation.oublierInstallation()).rejects.toThrow('déconnectez-vous');
  expect(config.origine()).toBe(A);
  expect(coffre.has('iplanner.origine')).toBe(false);
  await client.definirJetons(null);
  await expect(installation.choisirInstallation(B)).resolves.toBe(B);
});
