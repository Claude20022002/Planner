// Rôle : durées récentes et nom du minuteur (MOB-30, avenant 2) : ordre, doublons, cinq au plus, effacement, copie abîmée, autre compte.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions, ScrollView } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
const { act, monter } = doublerEcrans(jest, { routeur: {}, parametres: {} });
jest.doMock('../src/api/donnees', () => ({ roleDuCompte: () => 'enseignant' }));
jest.doMock('../src/direct/ecranAllume', () => jest.fn());
jest.doMock('../src/notifications', () => ({ Notifications: null }));
const { PREFIXE, viderCache } = require('../src/cache');
const { poserTitulaire } = require('../src/titulaire');
const { CLE_RECENTS, DUREES_DE_DEPART, ajouterRecent, lireRecents } = require('../src/enseignant/outils/recentsMinuteur');
const { annulerMinuteur, lireOutils, nommerMinuteur, reglerMinuteur, viderOutils } = require('../src/enseignant/outils/memoire');
const Minuteur = require('../src/app/outils/minuteur').default;
const Roue = require('../src/formulaire/Roue').default;

const appuyer = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });
const ecrireCopie = (donnees) => AsyncStorage.setItem(PREFIXE + CLE_RECENTS, JSON.stringify({ donnees, le: '2027-01-01T10:00:00Z', compte: 7 }));

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
  poserTitulaire(7);
  await viderOutils();
});
afterEach(async () => {
  await act(async () => { await viderOutils(); });
  jest.useRealTimers();
});

test('la plus récente en tête, une seule fois par durée et nom, cinq au plus', () => {
  const r = (s, nom = '') => ({ s, nom });
  expect(ajouterRecent([r(60), r(120)], r(120))).toEqual([r(120), r(60)]);
  expect(ajouterRecent([r(60)], r(60, 'Exposé'))).toEqual([r(60, 'Exposé'), r(60)]);
  expect(ajouterRecent([1, 2, 3, 4, 5].map((n) => r(n * 60)), r(600))).toEqual([r(600), r(60), r(120), r(180), r(240)]);
});

test('une copie abîmée ou celle d’un autre compte ne se lit pas', async () => {
  expect(await lireRecents()).toEqual(DUREES_DE_DEPART);
  await AsyncStorage.setItem(PREFIXE + CLE_RECENTS, '{abîmé');
  expect(await lireRecents()).toEqual(DUREES_DE_DEPART);
  await ecrireCopie([{ s: 90, nom: 'Oral' }, { s: '90', nom: '' }, { s: 1, nom: '' }, { s: 99999, nom: '' }, { s: 60 }, null, { s: 60, nom: 'x'.repeat(41) }]);
  expect(await lireRecents()).toEqual([{ s: 90, nom: 'Oral' }]);
  poserTitulaire(8);
  expect(await lireRecents()).toEqual(DUREES_DE_DEPART);
});

test('un minuteur nommé entre dans les récents, et un appui le relance avec son nom', async () => {
  const rendu = await monter(Minuteur);
  const champ = parEtiquette(rendu, 'Description').find((n) => n.props.onChangeText);
  await act(async () => { champ.props.onChangeText('Exercice 3'); });
  await appuyer(rendu, 'Démarrer');
  // Pendant le décompte : le nom se lit, la liste est cachée
  expect(texteEcrit(rendu)).toContain('Exercice 3');
  expect(texteEcrit(rendu)).not.toContain('Récents');
  await appuyer(rendu, 'Annuler');
  await act(async () => { nommerMinuteur(''); });
  expect(await lireRecents()).toEqual([{ s: 300, nom: 'Exercice 3' }, ...DUREES_DE_DEPART]);
  await appuyer(rendu, 'Démarrer 10 min');
  expect(lireOutils().minuteur.duree).toBe(600_000);
  await act(async () => { await annulerMinuteur(); });
  await appuyer(rendu, 'Démarrer Exercice 3, 5 min');
  expect(lireOutils()).toMatchObject({ nomMinuteur: 'Exercice 3', minuteur: { duree: 300_000 } });
  expect(lireOutils().minuteur.fin).not.toBeNull();
});

test('reprendre après une pause n’ajoute rien', async () => {
  const rendu = await monter(Minuteur);
  await appuyer(rendu, 'Démarrer');
  await appuyer(rendu, 'Pause');
  const avant = await lireRecents();
  await act(async () => { nommerMinuteur('Autre'); });
  await appuyer(rendu, 'Reprendre');
  expect(await lireRecents()).toEqual(avant);
});

test('« Effacer » vide la liste pour de bon ; la déconnexion la remet au départ', async () => {
  const rendu = await monter(Minuteur);
  await appuyer(rendu, 'Effacer les récents');
  expect(texteEcrit(rendu)).not.toContain('Récents');
  expect(await lireRecents()).toEqual([]);
  await viderCache();
  expect(await lireRecents()).toEqual(DUREES_DE_DEPART);
});

const roue = (rendu, libelle) => rendu.root.findAllByType(Roue).find((n) => n.props.libelle === libelle);
/** Fait tourner la roue jusqu'au cran `n`, sans la laisser s'arrêter */
const tourner = (rendu, libelle, n) => {
  const liste = roue(rendu, libelle).findByType(ScrollView).props;
  act(() => {
    liste.onScrollBeginDrag();
    liste.onScroll({ nativeEvent: { contentOffset: { y: n * liste.snapToInterval } } });
  });
};

test('« Démarrer » pendant que deux roues tournent part avec la durée affichée', async () => {
  const rendu = await monter(Minuteur);
  tourner(rendu, 'Heures', 1);
  tourner(rendu, 'Minutes', 20);
  await appuyer(rendu, 'Démarrer');
  expect(lireOutils().minuteur.duree).toBe(80 * 60_000);
  expect((await lireRecents())[0]).toEqual({ s: 4800, nom: '' });
});

test('de 9 à 10 secondes, « Démarrer » s’ouvre dès que la roue tourne ; arrêtée sous 10, il reste éteint', async () => {
  const rendu = await monter(Minuteur);
  await act(async () => { reglerMinuteur(9); });
  expect(bouton(rendu, 'Démarrer').props.disabled).toBe(true);
  tourner(rendu, 'Secondes', 10);
  expect(bouton(rendu, 'Démarrer').props.disabled).toBe(false);
  await appuyer(rendu, 'Démarrer');
  expect(lireOutils().minuteur).toMatchObject({ duree: 10_000, fin: expect.any(Number) });
  await appuyer(rendu, 'Annuler');
  tourner(rendu, 'Secondes', 4);
  await appuyer(rendu, 'Démarrer');
  expect(lireOutils().minuteur).toMatchObject({ duree: 4_000, fin: null });
  expect(bouton(rendu, 'Démarrer').props.disabled).toBe(true);
});

test('l’anneau et ses boutons se tiennent au milieu de l’écran pendant le décompte', async () => {
  const rendu = await monter(Minuteur);
  const cadre = () => rendu.root.findAll((n) => n.props.testID === 'minuteur')[0].props.style;
  expect(cadre().justifyContent).toBeUndefined();
  await appuyer(rendu, 'Démarrer');
  expect(cadre()).toMatchObject({ flexGrow: 1, justifyContent: 'center' });
  await appuyer(rendu, 'Pause');
  expect(cadre()).toMatchObject({ flexGrow: 1, justifyContent: 'center' });
});

test('déconnexion pendant la première lecture : le nom ne passe pas au compte suivant', async () => {
  let finir;
  const lire = AsyncStorage.getItem.getMockImplementation();
  AsyncStorage.getItem.mockImplementation(() => new Promise((resoudre) => { finir = () => resoudre(null); }));
  const rendu = await monter(Minuteur);
  await act(async () => { nommerMinuteur('Nom du premier'); });
  act(() => { bouton(rendu, 'Démarrer').props.onPress(); });
  await act(async () => { await viderOutils(); });
  poserTitulaire(8);
  AsyncStorage.getItem.mockImplementation(lire);
  await act(async () => { finir(); });
  expect(await AsyncStorage.getItem(PREFIXE + CLE_RECENTS)).toBeNull();
  expect(await lireRecents()).toEqual(DUREES_DE_DEPART);
});

test('320 points et texte à 200 % : les trois colonnes tiennent dans la bande', async () => {
  const avant = Dimensions.get('window');
  const poser = (fenetre) => act(() => { Dimensions.set({ window: fenetre, screen: fenetre }); });
  poser({ width: 320, height: 640, scale: 2, fontScale: 2 });
  const rendu = await monter(Minuteur);
  const largeurs = rendu.root.findAll((n) => n.type === 'View' && n.props.accessibilityRole === 'adjustable').map((n) => n.props.style.flexBasis);
  expect(largeurs).toHaveLength(3);
  // 320, moins 16 de chaque côté de l'écran et 8 de chaque côté de la bande
  expect(largeurs.reduce((a, b) => a + b)).toBeLessThanOrEqual(272);
  poser(avant);
});
