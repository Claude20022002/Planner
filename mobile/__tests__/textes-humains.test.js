// Rôle : règles d'écriture des textes de l'application (avenant 2, § 10, skill humanizer) : pas de point médian entre deux mots, français et anglais alignés, pas de formule de politesse creuse.
import i18n from '../src/i18n';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const paquet = (langue) => i18n.getResourceBundle(langue, 'translation');

/** Toutes les chaînes d'un arbre, avec leur chemin */
const chaines = (noeud, chemin = []) =>
  Object.entries(noeud).flatMap(([cle, valeur]) => (typeof valeur === 'string' ? [[[...chemin, cle].join('.'), valeur]] : valeur && typeof valeur === 'object' ? chaines(valeur, [...chemin, cle]) : []));

// Les textes des jeux et des simulations viennent de shared/ (partagés avec le site) : hors de ce passage
const hors = (chemin) => chemin.startsWith('simulations.');

describe.each(['fr', 'en'])('textes en %s', (langue) => {
  test('aucun point médian entre deux mots dans les textes de l\'application', () => {
    const fautes = chaines(paquet(langue)).filter(([chemin, texte]) => !hors(chemin) && / · /.test(texte)).map(([chemin]) => chemin);
    expect(fautes).toEqual([]);
  });

  test('une séance à reprogrammer se lit sans point médian', () => {
    expect(i18n.t('status.a_reprogrammer', { lng: langue })).not.toMatch(/·/);
  });
});

test('aucun « Please » dans les textes anglais de l\'application : l\'impératif suffit', () => {
  const fautes = chaines(paquet('en')).filter(([chemin, texte]) => chemin.startsWith('app.') && /\bPlease\b/.test(texte)).map(([chemin]) => chemin);
  expect(fautes).toEqual([]);
});

test('le français et l\'anglais disent la même chose des messages d\'erreur de connexion', () => {
  for (const cle of ['erreurRole', 'erreurConfiguration', 'erreurTrop']) {
    expect(i18n.t(`app.connexion.${cle}`, { lng: 'fr' })).toBeTruthy();
    expect(i18n.t(`app.connexion.${cle}`, { lng: 'en' })).not.toBe(i18n.t(`app.connexion.${cle}`, { lng: 'fr' }));
  }
  expect(i18n.t('app.connexion.erreurRole', { lng: 'en' })).toMatch(/your account/i);
  expect(i18n.t('app.tableau.horsLigne', { lng: 'en' })).toMatch(/day as it was/);
});
