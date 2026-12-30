// Rôle : régression du pilotage (MOB-23, lot 1) : une action refusée se dit, un double appui n’envoie qu’une fois, Terminer attend la confirmation.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7' };
const routeur = {};
const { act, monter } = doublerEcrans(jest, { parametres, routeur });

const mockLancer = {
  vueQuizDirect: jest.fn(),
  agirQuizDirect: jest.fn(),
  lienQrQuiz: (code) => `https://ecole.test/quiz/code/${code}`,
  vueJeuDirect: jest.fn(),
  terminerJeu: jest.fn(),
  lienQrJeu: (code) => `https://ecole.test/jeux/session/${code}`,
};
jest.doMock('../src/direct/lancer', () => mockLancer);
jest.doMock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(),
  deactivateKeepAwake: jest.fn(),
}));

const vueQuestion = {
  titre: 'Révision', etape: 'question', code: 'ABC234', joueurs: 2, reponses_recues: 1, index: 0, total: 3, duree_s: 20,
  question: { type: 'choix_unique', enonce: 'Combien font deux et deux ?', options: [{ id: 'o1', texte: 'Quatre' }, { id: 'o2', texte: 'Cinq' }] },
};
const vueJeu = { statut: 'ouverte', code: 'JKMNPQ' };

beforeEach(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockLancer.vueQuizDirect.mockResolvedValue(vueQuestion);
  mockLancer.agirQuizDirect.mockResolvedValue(vueQuestion);
  mockLancer.vueJeuDirect.mockResolvedValue(vueJeu);
  mockLancer.terminerJeu.mockResolvedValue({ statut: 'terminee', code: 'JKMNPQ' });
});
afterEach(() => {
  Alert.alert.mockRestore();
  jest.clearAllMocks();
});

const boutonsAlerte = () => {
  const [, , actions] = Alert.alert.mock.calls[0];
  return {
    continuer: actions.find((a) => a.style === 'cancel'),
    terminer: actions.find((a) => a.style === 'destructive'),
  };
};

test('un rejet de agirQuizDirect affiche l’erreur et garde l’étape', async () => {
  mockLancer.agirQuizDirect.mockRejectedValue({ code: 'RESEAU' });
  const rendu = await monter(require('../src/app/direct/quiz/[id]').default);
  await act(async () => { await bouton(rendu, 'Fermer les réponses').props.onPress(); });
  expect(texteEcrit(rendu)).toMatch(/Pas de connexion/);
  expect(texteEcrit(rendu)).toMatch(/Combien font deux et deux/);
  expect(bouton(rendu, 'Fermer les réponses')).toBeTruthy();
});

test('un rejet de terminerJeu affiche l’erreur et garde la partie ouverte', async () => {
  mockLancer.terminerJeu.mockRejectedValue({ statut: 500 });
  const rendu = await monter(require('../src/app/direct/jeu/[id]').default);
  await act(async () => { await bouton(rendu, 'Terminer').props.onPress(); });
  const { terminer } = boutonsAlerte();
  await act(async () => { await terminer.onPress(); });
  expect(texteEcrit(rendu)).toMatch(/n’a pas abouti|Réessayez/);
  expect(bouton(rendu, 'Terminer')).toBeTruthy();
  expect(texteEcrit(rendu)).not.toMatch(/C’est terminé/);
});

test('deux appuis rapides n’appellent agirQuizDirect qu’une fois', async () => {
  let finir;
  mockLancer.agirQuizDirect.mockImplementation(() => new Promise((resolve) => { finir = resolve; }));
  const rendu = await monter(require('../src/app/direct/quiz/[id]').default);
  const suivant = bouton(rendu, 'Fermer les réponses');
  await act(async () => {
    suivant.props.onPress();
    suivant.props.onPress();
  });
  expect(mockLancer.agirQuizDirect).toHaveBeenCalledTimes(1);
  await act(async () => { finir(vueQuestion); });
});

test('Terminer le quiz n’appelle agirQuizDirect qu’après la confirmation', async () => {
  const rendu = await monter(require('../src/app/direct/quiz/[id]').default);
  await act(async () => { await bouton(rendu, 'Terminer').props.onPress(); });
  expect(mockLancer.agirQuizDirect).not.toHaveBeenCalled();
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  const [, message] = Alert.alert.mock.calls[0];
  expect(message).toBe('Les étudiants ne pourront plus répondre.');
  const { continuer, terminer } = boutonsAlerte();
  expect(continuer.text).toBe('Continuer');
  expect(terminer.text).toBe('Terminer la partie');
  await act(async () => { await continuer.onPress?.(); });
  expect(mockLancer.agirQuizDirect).not.toHaveBeenCalled();
  await act(async () => { await bouton(rendu, 'Terminer').props.onPress(); });
  await act(async () => { await boutonsAlerte().terminer.onPress(); });
  expect(mockLancer.agirQuizDirect).toHaveBeenCalledTimes(1);
  expect(mockLancer.agirQuizDirect).toHaveBeenCalledWith('7', 'terminer');
});

test('Terminer le jeu n’appelle terminerJeu qu’après la confirmation', async () => {
  const rendu = await monter(require('../src/app/direct/jeu/[id]').default);
  await act(async () => { await bouton(rendu, 'Terminer').props.onPress(); });
  expect(mockLancer.terminerJeu).not.toHaveBeenCalled();
  const { continuer, terminer } = boutonsAlerte();
  await act(async () => { await continuer.onPress?.(); });
  expect(mockLancer.terminerJeu).not.toHaveBeenCalled();
  await act(async () => { await bouton(rendu, 'Terminer').props.onPress(); });
  await act(async () => { await boutonsAlerte().terminer.onPress(); });
  expect(mockLancer.terminerJeu).toHaveBeenCalledTimes(1);
  expect(mockLancer.terminerJeu).toHaveBeenCalledWith('7');
});

const ouvrirQuiz = async (vue) => {
  mockLancer.vueQuizDirect.mockResolvedValue(vue);
  return monter(require('../src/app/direct/quiz/[id]').default);
};
const etiquettes = (rendu) => rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel).map((n) => n.props.accessibilityLabel.replace(/\u00a0|\u202f/g, ' '));

test('pendant la question : le compte des réponses, et leur répartition seulement si le prof la demande', async () => {
  const rendu = await ouvrirQuiz(vueQuestion);
  expect(etiquettes(rendu)).toContain('1 réponse sur 2');
  expect(texteEcrit(rendu)).toContain('Question 1 sur 3');
  expect(mockLancer.vueQuizDirect).toHaveBeenLastCalledWith('7', { suivi: false });
  mockLancer.vueQuizDirect.mockResolvedValue({ ...vueQuestion, suivi: { repartition: [{ id: 'o1', nombre: 1 }, { id: 'o2', nombre: 0 }], nuage: null } });
  const interrupteur = rendu.root.findAll((n) => n.props.accessibilityLabel === 'Voir les réponses arriver' && typeof n.props.onValueChange === 'function')[0];
  await act(async () => { interrupteur.props.onValueChange(true); });
  expect(mockLancer.vueQuizDirect).toHaveBeenLastCalledWith('7', { suivi: true });
  expect(etiquettes(rendu)).toContain('Quatre, 1 réponse, 100 %');
  // Le vote est ouvert : rien ne dit laquelle est la bonne
  expect(etiquettes(rendu).join(' ')).not.toContain('Bonne réponse');
});

test('à la correction : les bonnes réponses, les barres, la suite et le classement', async () => {
  const vue = {
    ...vueQuestion, etape: 'correction', index: 2, reponses_recues: 2,
    correction: { bonne_reponse: 'o1', explication: 'Deux fois deux.', repartition: [{ id: 'o1', nombre: 1 }, { id: 'o2', nombre: 1 }], nuage: null, justes: 1 },
  };
  mockLancer.agirQuizDirect.mockResolvedValue(vue);
  const rendu = await ouvrirQuiz(vue);
  expect(etiquettes(rendu)).toEqual(expect.arrayContaining(['1 bonne réponse sur 2', 'Quatre, Bonne réponse, 1 réponse, 50 %', 'Cinq, 1 réponse, 50 %']));
  expect(texteEcrit(rendu)).toContain('Deux fois deux.');
  // Dernière question : la suite est le classement final
  await act(async () => { await bouton(rendu, 'Voir le classement final').props.onPress(); });
  expect(mockLancer.agirQuizDirect).toHaveBeenLastCalledWith('7', 'suivante');
  await act(async () => { await bouton(rendu, 'Montrer le classement').props.onPress(); });
  expect(mockLancer.agirQuizDirect).toHaveBeenLastCalledWith('7', 'classement');
});

test('réponse courte : le nuage et la réponse attendue ; plus un mot revient, plus il est grand', async () => {
  const { tailleDuMot } = require('../src/direct/suivi/Nuage');
  expect(tailleDuMot(1, 5)).toBeLessThan(tailleDuMot(3, 5));
  expect(tailleDuMot(3, 5)).toBeLessThan(tailleDuMot(5, 5));
  const rendu = await ouvrirQuiz({
    ...vueQuestion, etape: 'correction', reponses_recues: 3, question: { type: 'reponse_courte', enonce: 'Capitale du Maroc ?' },
    correction: { bonne_reponse: ['Rabat'], explication: null, repartition: null, nuage: [{ texte: 'Rabat', nombre: 2 }, { texte: 'Fès', nombre: 1 }], justes: 2 },
  });
  expect(etiquettes(rendu)).toEqual(expect.arrayContaining(['Rabat, 2 réponses', 'Fès, 1 réponse']));
  expect(texteEcrit(rendu)).toContain('Réponse attendue : Rabat');
});

test('le classement final nomme les joueurs avec leurs points', async () => {
  const rendu = await ouvrirQuiz({ ...vueQuestion, etape: 'termine', question: undefined, classement: [{ id_user: 4, rang: 1, prenom: 'Aya', nom: 'Fictive', points: 1500 }], equipes: null });
  expect(etiquettes(rendu)).toContain('1. Aya Fictive, 1 500 points');
  expect(bouton(rendu, 'Terminer')).toBeUndefined();
  await act(async () => { await bouton(rendu, 'Voir les résultats').props.onPress(); });
  expect(routeur.replace).toHaveBeenLastCalledWith('/quiz-enseignant/passation/7');
});

test('le bouton de l’étape et son refus restent sous la page, hors de ce qui défile', async () => {
  const { ScrollView, Text } = require('react-native');
  mockLancer.agirQuizDirect.mockRejectedValue({ code: 'RESEAU' });
  for (const [etape, libelle] of [['attente', 'Commencer'], ['question', 'Fermer les réponses'], ['classement', 'Question suivante']]) {
    const rendu = await ouvrirQuiz({ ...vueQuestion, etape, classement: [], equipes: null });
    await act(async () => { await bouton(rendu, libelle).props.onPress(); });
    const defile = rendu.root.findByType(ScrollView);
    const textesDefilants = defile.findAllByType(Text).map((n) => [].concat(n.props.children).join('')).join(' ');
    expect(texteEcrit(rendu)).toMatch(/Pas de connexion/);
    expect(textesDefilants).not.toMatch(/Pas de connexion/);
    expect(bouton({ root: defile }, libelle)).toBeUndefined();
    expect(bouton({ root: defile }, 'Terminer')).toBeTruthy();
  }
});
