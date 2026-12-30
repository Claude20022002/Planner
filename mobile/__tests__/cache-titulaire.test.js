// Rôle : une copie gardée sur le téléphone n'est lue que par le compte qui l'a écrite, et une réponse arrivée après la déconnexion ne sert plus à personne.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/config', () => ({ ADRESSE_PROPOSEE: '', apiPlanner: () => 'https://ecole.exemple.org/api', configurationSure: () => true, origine: () => 'https://ecole.exemple.org' }));
jest.mock('../src/auth/stockage', () => ({
  effacerJetons: jest.fn(async () => {}), enregistrerJetons: jest.fn(async () => {}), lireJetons: jest.fn(async () => null),
  lireIdentifiantInstallation: jest.fn(async () => 'essai'), oublierIdentifiantInstallation: jest.fn(async () => {}),
}));

const AsyncStorage = require('@react-native-async-storage/async-storage');
const { ecrireCache, lireCache, PREFIXE, viderCache } = require('../src/cache');
const { poserTitulaire } = require('../src/titulaire');
const { definirJetons, definirSurSessionPerdue, jetonsCourants, planner } = require('../src/api/client');

const lus = async (cle) => (await lireCache(cle))?.donnees ?? null;

beforeEach(async () => {
  await AsyncStorage.clear();
  poserTitulaire(undefined);
});

describe('le cache suit le compte', () => {
  test('sans compte connecté, rien ne s’écrit', async () => {
    poserTitulaire(null);
    await ecrireCache('tableau', { seances: [1] });
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });
  test('la copie d’un autre compte ne se lit pas ; la sienne, si', async () => {
    poserTitulaire('7');
    await ecrireCache('tableau', 'de 7');
    poserTitulaire('8');
    expect(await lus('tableau')).toBeNull();
    poserTitulaire('7');
    expect(await lus('tableau')).toBe('de 7');
  });
  test('au démarrage, avant de connaître le compte, la copie se lit ; une copie d’une version plus ancienne aussi', async () => {
    poserTitulaire('7');
    await ecrireCache('titulaire', '7');
    await AsyncStorage.setItem(`${PREFIXE}ancienne`, JSON.stringify({ donnees: 'avant', le: '2026-12-01T08:00:00.000Z' }));
    expect(await lus('ancienne')).toBe('avant');
    poserTitulaire(undefined);
    expect(await lus('titulaire')).toBe('7');
  });
});

describe('réponse arrivée après la déconnexion', () => {
  const retenir = () => {
    let liberer;
    global.fetch = jest.fn(() => new Promise((suite) => { liberer = () => suite({ ok: true, status: 200, text: async () => '{"seances":["de 7"]}' }); }));
    return () => liberer();
  };
  const entrer = async (id) => { await definirJetons({ acces: `a${id}`, renouvellement: `r${id}` }); poserTitulaire(id); };
  const sortir = async () => { await definirJetons(null); poserTitulaire(null); await viderCache(); };
  // L'écran de l'accueil : lire, puis garder la réponse
  const lire = () => planner('/seances').then((d) => ecrireCache('tableau', d));

  test.each([['avant', false], ['après', true]])('libérée %s l’arrivée du compte suivant : il n’en voit rien', async (_cas, entre) => {
    await entrer('7');
    const liberer = retenir();
    const lecture = lire().catch((e) => e.code);
    await new Promise((suite) => { setTimeout(suite, 0); });
    await sortir();
    if (entre) await entrer('8');
    liberer();
    expect(await lecture).toBe('SESSION_FERMEE');
    if (!entre) await entrer('8');
    expect(await lus('tableau')).toBeNull();
  });

  test.each([['accordé', 200, '{"access_token":"neuf","refresh_token":"neuf"}'], ['refusé', 401, '{}']])('un renouvellement %s après la déconnexion ne touche pas la session suivante', async (_cas, status, texte) => {
    const perdue = jest.fn();
    definirSurSessionPerdue(perdue);
    await entrer('7');
    let liberer;
    global.fetch = jest.fn((url) => (String(url).endsWith('/auth/refresh')
      ? new Promise((suite) => { liberer = () => suite({ ok: status === 200, status, text: async () => texte }); })
      : Promise.resolve({ ok: false, status: 401, text: async () => '{"code":"TOKEN_EXPIRED"}' })));
    const lecture = lire().catch((e) => e.code);
    await new Promise((suite) => { setTimeout(suite, 0); });
    expect(typeof liberer).toBe('function');
    await sortir();
    await entrer('8');
    liberer();
    expect(await lecture).toBe('SESSION_FERMEE');
    expect(jetonsCourants()).toMatchObject({ acces: 'a8', renouvellement: 'r8' });
    expect(perdue).not.toHaveBeenCalled();
  });

  test('une écriture à refaire après un changement de compte ne part pas avec les jetons du suivant', async () => {
    await entrer('7');
    let liberer;
    global.fetch = jest.fn((url) => (String(url).endsWith('/auth/refresh')
      ? Promise.resolve({ ok: true, status: 200, text: async () => '{"access_token":"neuf8","refresh_token":"neuf8"}' })
      : new Promise((suite) => { liberer = () => suite({ ok: false, status: 401, text: async () => '{"code":"TOKEN_EXPIRED"}' }); })));
    const ecriture = planner('/annonces', { method: 'POST', body: { titre: 'de 7' } }).catch((e) => e.code);
    await new Promise((suite) => { setTimeout(suite, 0); });
    await sortir();
    await entrer('8');
    liberer();
    expect(await ecriture).toBe('SESSION_FERMEE');
    expect(global.fetch.mock.calls.filter(([url]) => String(url).endsWith('/annonces'))).toHaveLength(1);
    expect(jetonsCourants()).toMatchObject({ acces: 'neuf8' });
  });

  test('un jeton renouvelé pendant la lecture ne ferme pas la session', async () => {
    await entrer('7');
    const liberer = retenir();
    const lecture = lire();
    await new Promise((suite) => { setTimeout(suite, 0); });
    await definirJetons({ acces: 'neuf', renouvellement: 'neuf' });
    liberer();
    await lecture;
    expect(await lus('tableau')).toEqual({ seances: ['de 7'] });
  });
});
