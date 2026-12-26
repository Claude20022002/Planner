// Rôle : régression du pilotage (MOB-23, lot 1) : une action refusée se dit, un double appui n’envoie qu’une fois, Terminer attend la confirmation.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7' };
const { act, monter } = doublerEcrans(jest, { parametres });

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
  titre: 'Révision', etape: 'question', code: 'ABC234', joueurs: 2,
  question: { enonce: 'Combien font deux et deux ?' },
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
  await act(async () => { await bouton(rendu, 'Question suivante').props.onPress(); });
  expect(texteEcrit(rendu)).toMatch(/Pas de connexion/);
  expect(texteEcrit(rendu)).toMatch(/Combien font deux et deux/);
  expect(bouton(rendu, 'Question suivante')).toBeTruthy();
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

test('deux appuis rapides sur Suivante n’appellent agirQuizDirect qu’une fois', async () => {
  let finir;
  mockLancer.agirQuizDirect.mockImplementation(() => new Promise((resolve) => { finir = resolve; }));
  const rendu = await monter(require('../src/app/direct/quiz/[id]').default);
  const suivant = bouton(rendu, 'Question suivante');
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
