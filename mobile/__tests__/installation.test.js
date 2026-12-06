/**
 * Installation choisie dans l'application (MOB-07, étape 2) : adresse réduite à son origine,
 * HTTPS seul hors développement, vérification sur /api/etablissement sans rien d'autre que la
 * requête publique, et origine gardée dans le trousseau avec l'effacement de l'ancienne école.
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

let installation;
let config;
let SecureStore;
let AsyncStorage;

const charger = (proposee = 'https://proposee.test') => {
  jest.resetModules();
  process.env.EXPO_PUBLIC_API_URL = proposee;
  SecureStore = require('expo-secure-store');
  AsyncStorage = require('@react-native-async-storage/async-storage');
  config = require('../src/config');
  installation = require('../src/installation');
};

beforeEach(async () => {
  charger();
  SecureStore.__coffre.clear();
  await AsyncStorage.clear();
});

describe('normaliserAdresse', () => {
  const prod = (texte) => installation.normaliserAdresse(texte, { developpement: false });

  test("garde l'origine seule, en minuscules, avec https:// ajouté au nom seul", () => {
    expect(prod('planner.exemple.org')).toEqual({ origine: 'https://planner.exemple.org' });
    expect(prod('  Planner.Exemple.ORG  ')).toEqual({ origine: 'https://planner.exemple.org' });
    expect(prod('HTTPS://planner.exemple.org/chemin/page?x=1#haut')).toEqual({ origine: 'https://planner.exemple.org' });
    expect(prod('planner.exemple.org/connexion')).toEqual({ origine: 'https://planner.exemple.org' });
  });

  test('retire tout « nom@ » : le domaine montré est celui où partira la requête', () => {
    expect(prod('https://planner.ecole.org@pirate.test/')).toEqual({ origine: 'https://pirate.test' });
    expect(prod('nom:secret@planner.exemple.org')).toEqual({ origine: 'https://planner.exemple.org' });
  });

  test('garde un port, sauf le port par défaut', () => {
    expect(prod('planner.exemple.org:8443')).toEqual({ origine: 'https://planner.exemple.org:8443' });
    expect(prod('https://planner.exemple.org:443/')).toEqual({ origine: 'https://planner.exemple.org' });
    expect(prod('planner.exemple.org:70000')).toEqual({ erreur: 'invalide' });
  });

  test("refuse http:// hors développement, l'accepte en développement", () => {
    expect(prod('http://planner.exemple.org')).toEqual({ erreur: 'http' });
    expect(installation.normaliserAdresse('http://10.0.2.2:5000', { developpement: true })).toEqual({ origine: 'http://10.0.2.2:5000' });
    expect(installation.normaliserAdresse('http://10.0.2.2:80/', { developpement: true })).toEqual({ origine: 'http://10.0.2.2' });
  });

  test('refuse le vide et ce qui n\'est pas une adresse', () => {
    expect(prod('')).toEqual({ erreur: 'vide' });
    expect(prod('   ')).toEqual({ erreur: 'vide' });
    expect(prod(undefined)).toEqual({ erreur: 'vide' });
    expect(prod('ftp://planner.exemple.org')).toEqual({ erreur: 'invalide' });
    expect(prod('javascript:alert(1)')).toEqual({ erreur: 'invalide' });
    expect(prod('mon école')).toEqual({ erreur: 'invalide' });
    expect(prod('planner..exemple.org')).toEqual({ erreur: 'invalide' });
    expect(prod('https://')).toEqual({ erreur: 'invalide' });
  });
});

describe('verifierInstallation', () => {
  const repondre = (status, corps) => jest.fn(async () => ({ status, ok: status >= 200 && status < 300, json: async () => corps }));

  test("une installation Planner : nom, logo, et seulement la requête publique, sans cookie", async () => {
    const lire = repondre(200, { nom: 'École exemple', logo: { version: 3 } });
    await expect(installation.verifierInstallation('https://planner.exemple.org', lire)).resolves.toMatchObject({ nom: 'École exemple', logo: 'https://planner.exemple.org/api/etablissement/logo?v=3' });
    const [url, options] = lire.mock.calls[0];
    expect(url).toBe('https://planner.exemple.org/api/etablissement');
    expect(options.credentials).toBe('omit');
    expect(Object.keys(options.headers)).toEqual(['Accept']);
  });

  test("sans logo, le nom seul", async () => {
    await expect(installation.verifierInstallation('https://p.test', repondre(200, { nom: 'École', logo: null }))).resolves.toMatchObject({ nom: 'École', logo: null });
  });

  test("une réponse qui n'est pas Planner est refusée", async () => {
    await expect(installation.verifierInstallation('https://p.test', repondre(200, { titre: 'Autre site' }))).resolves.toEqual({ erreur: 'pas-planner' });
    await expect(installation.verifierInstallation('https://p.test', repondre(404, null))).resolves.toEqual({ erreur: 'pas-planner' });
    const pasJson = jest.fn(async () => ({ status: 200, ok: true, json: async () => JSON.parse('<html>') }));
    await expect(installation.verifierInstallation('https://p.test', pasJson)).resolves.toEqual({ erreur: 'pas-planner' });
  });

  test("une réponse redirigée vers une autre origine est refusée : pas le nom d'une autre école", async () => {
    const venueDe = (url) => jest.fn(async () => ({ url, status: 200, ok: true, json: async () => ({ nom: 'École B', logo: { version: 1 } }) }));
    await expect(installation.verifierInstallation('https://a.test', venueDe('https://b.test/api/etablissement'))).resolves.toEqual({ erreur: 'pas-planner' });
    await expect(installation.verifierInstallation('https://a.test', venueDe('https://a.test:8443/api/etablissement'))).resolves.toEqual({ erreur: 'pas-planner' });
    await expect(installation.verifierInstallation('https://a.test', venueDe('http://a.test/api/etablissement'))).resolves.toEqual({ erreur: 'pas-planner' });
    // Même origine (port par défaut écrit, chemin redirigé) : acceptée
    await expect(installation.verifierInstallation('https://a.test', venueDe('https://a.test:443/api/etablissement/'))).resolves.toMatchObject({ nom: 'École B' });
  });

  test('erreur réseau ou serveur en panne : injoignable', async () => {
    await expect(installation.verifierInstallation('https://p.test', jest.fn(async () => { throw new TypeError('Network request failed'); }))).resolves.toEqual({ erreur: 'injoignable' });
    await expect(installation.verifierInstallation('https://p.test', repondre(502, null))).resolves.toEqual({ erreur: 'injoignable' });
  });

  test('délai dépassé : la requête est coupée, injoignable', async () => {
    const lire = jest.fn((url, { signal }) => new Promise((resoudre, rejeter) => signal.addEventListener('abort', () => rejeter(new Error('abandon')))));
    await expect(installation.verifierInstallation('https://p.test', lire, 20)).resolves.toEqual({ erreur: 'injoignable' });
    expect(lire.mock.calls[0][1].signal.aborted).toBe(true);
  });
});

describe('installation gardée sur le téléphone', () => {
  test("sans choix enregistré, l'adresse proposée par la construction", async () => {
    await expect(installation.lireInstallation()).resolves.toBe('https://proposee.test');
    expect(config.origine()).toBe('https://proposee.test');
  });

  test('sans choix ni adresse proposée : aucune installation', async () => {
    charger('');
    await expect(installation.lireInstallation()).resolves.toBeNull();
    expect(config.origine()).toBeNull();
  });

  test("le choix est gardé dans le trousseau et sert au lancement suivant", async () => {
    await installation.choisirInstallation('planner.exemple.org');
    expect(SecureStore.__coffre.get('iplanner.origine')).toBe('https://planner.exemple.org');
    expect(config.origine()).toBe('https://planner.exemple.org');
    const coffre = new Map(SecureStore.__coffre);
    charger();
    coffre.forEach((v, k) => SecureStore.__coffre.set(k, v));
    await expect(installation.lireInstallation()).resolves.toBe('https://planner.exemple.org');
  });

  test("une valeur enregistrée abîmée ou en http:// hors développement est ignorée", async () => {
    SecureStore.__coffre.set('iplanner.origine', 'n importe quoi');
    await expect(installation.lireInstallation()).resolves.toBe('https://proposee.test');
    global.__DEV__ = false;
    try {
      SecureStore.__coffre.set('iplanner.origine', 'http://planner.exemple.org');
      await expect(installation.lireInstallation()).resolves.toBe('https://proposee.test');
    } finally {
      global.__DEV__ = true;
    }
  });

  test("changer d'installation efface le cache et l'identité de l'ancienne école", async () => {
    await AsyncStorage.setItem('planner.cache.tableau', '{}');
    await AsyncStorage.setItem('planner.ecole', JSON.stringify({ nom: 'Ancienne', nom_court: 'Ancienne' }));
    await AsyncStorage.setItem('autre.cle', 'gardée');
    await installation.lireInstallation();
    await installation.choisirInstallation('https://nouvelle.test');
    expect(await AsyncStorage.getItem('planner.cache.tableau')).toBeNull();
    expect(await AsyncStorage.getItem('planner.ecole')).toBeNull();
    expect(await AsyncStorage.getItem('autre.cle')).toBe('gardée');
    expect(require('../src/ecole').identiteEcole().nom).toBe('Planner');
  });

  test("confirmer l'installation courante n'efface rien", async () => {
    await AsyncStorage.setItem('planner.cache.tableau', '{}');
    await installation.lireInstallation();
    await installation.choisirInstallation('https://proposee.test/');
    expect(await AsyncStorage.getItem('planner.cache.tableau')).toBe('{}');
  });

  test('une adresse refusée ne change rien', async () => {
    await installation.lireInstallation();
    await expect(installation.choisirInstallation('ftp://pirate.test')).rejects.toThrow('invalide');
    expect(config.origine()).toBe('https://proposee.test');
    expect(SecureStore.__coffre.has('iplanner.origine')).toBe(false);
  });

  test("oublier l'installation : plus aucune origine", async () => {
    await installation.choisirInstallation('https://planner.exemple.org');
    await installation.oublierInstallation();
    expect(SecureStore.__coffre.has('iplanner.origine')).toBe(false);
    expect(config.origine()).toBeNull();
  });
});
