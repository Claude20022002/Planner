// Rôle : le clavier dans l'éditeur de quiz (essai iPhone du 27 déc.) : « Question » reste à portée, une carte incomplète dit pourquoi, le champ en cours reste visible.
import { Keyboard, TextInput } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';
import { decalagePour } from '../src/formulaire/useClavier';

const { act, monter } = doublerEcrans(jest, { routeur: {}, parametres: { id: '5' } });
jest.doMock('../src/verre/Feuille', () => ({ __esModule: true, default: ({ children }) => children }));
const mockApi = { lireQuiz: jest.fn(), lireIa: jest.fn(async () => null), modifierQuestion: jest.fn() };
jest.doMock('../src/enseignant/quiz/api', () => mockApi);

const question = { id_question: 1, type: 'choix_unique', enonce: 'Première ?', points: 1, explication: null, id_media: null, extrait: null, duree_s: null, origine: 'manuel', a_relire: false, donnees: { options: [{ id: 'o1', texte: 'Oui' }, { id: 'o2', texte: 'Non' }], bonne: 'o1' } };
let ecoutes;
let fermer;

beforeEach(() => {
  ecoutes = {};
  mockApi.lireQuiz.mockResolvedValue({ id_questionnaire: 5, titre: 'Révision', description: null, reglages: {}, questions: [question] });
  jest.spyOn(Keyboard, 'addListener').mockImplementation((nom, f) => {
    (ecoutes[nom] ??= new Set()).add(f);
    return { remove: () => ecoutes[nom].delete(f) };
  });
  fermer = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

const emettre = (nom) => act(async () => { for (const f of [...(ecoutes[nom] ?? [])]) await f({ duration: 0, endCoordinates: { screenY: 500, height: 300 } }); });
const ouvrirClavier = async () => { await emettre('keyboardWillShow'); await emettre('keyboardDidShow'); };
const toucher = async (rendu, libelle) => {
  const cible = libelle instanceof RegExp ? rendu.root.findAll((n) => typeof n.props.onPress === 'function' && libelle.test(n.props.accessibilityLabel ?? ''))[0] : bouton(rendu, libelle);
  await act(async () => { await cible.props.onPress(); });
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => n.props.accessibilityLabel === libelle && typeof n.props.onChangeText === 'function')[0];
const ouvrir = () => monter(require('../src/app/quiz-enseignant/[id]').default);

test('clavier ouvert : la barre garde « Question » et offre de le fermer ; « Donner » revient après', async () => {
  const rendu = await ouvrir();
  expect(bouton(rendu, 'Fermer le clavier')).toBeUndefined();
  await ouvrirClavier();
  expect(bouton(rendu, 'Ajouter une question')).toBeDefined();
  expect(bouton(rendu, 'Donner aux étudiants')).toBeUndefined();
  await toucher(rendu, 'Fermer le clavier');
  expect(fermer).toHaveBeenCalledTimes(1);
  await emettre('keyboardWillHide');
  await emettre('keyboardDidHide');
  expect(bouton(rendu, 'Fermer le clavier')).toBeUndefined();
  expect(bouton(rendu, 'Donner aux étudiants')).toBeDefined();
});

test('« Question » ferme le clavier puis ouvre les types ; carte incomplète : les types restent fermés, avec la raison', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, /^Question 1\. /);
  await act(async () => { champ(rendu, 'Réponse 2').props.onChangeText(''); });
  await toucher(rendu, 'Ajouter une question');
  expect(fermer).toHaveBeenCalled();
  expect(parEtiquette(rendu, /^Vrai ou faux\. /)).toHaveLength(0);
  expect(texteEcrit(rendu)).toContain('Chaque réponse doit avoir un texte.');
  await act(async () => { champ(rendu, 'Réponse 2').props.onChangeText('Non'); });
  await toucher(rendu, 'Ajouter une question');
  expect(parEtiquette(rendu, /^Vrai ou faux\. /).length).toBeGreaterThan(0);
});

test('le clavier posé ramène le champ caché dans la zone visible', async () => {
  const React = require('react');
  const useClavier = require('../src/formulaire/useClavier').default;
  const zone = { measureInWindow: (f) => f(0, 100, 390, 300), scrollTo: jest.fn() };
  jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue({ measureInWindow: (f) => f(0, 420, 390, 80) });
  let suivre;
  function Essai() {
    const ref = React.useRef(zone);
    ({ suivre } = useClavier(ref));
    return null;
  }
  await monter(Essai);
  suivre.onScroll({ nativeEvent: { contentOffset: { y: 50 } } });
  await emettre('keyboardDidShow');
  expect(zone.scrollTo).toHaveBeenCalledWith({ y: 166, animated: true });
});

test('de combien défiler', () => {
  const zone = { haut: 100, hauteur: 300 };
  expect(decalagePour(zone, { haut: 150, hauteur: 50 })).toBe(0);
  expect(decalagePour(zone, { haut: 40, hauteur: 50 })).toBe(-76);
  expect(decalagePour(zone, { haut: 420, hauteur: 80 })).toBe(116);
  // Plus grand que la zone : son début d'abord ; s'il la remplit déjà, rien ne bouge
  expect(decalagePour(zone, { haut: 200, hauteur: 600 })).toBe(84);
  expect(decalagePour(zone, { haut: 50, hauteur: 600 })).toBe(0);
});
