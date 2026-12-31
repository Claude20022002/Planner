// Rôle : écran du quiz en direct de l'étudiant : explication à la correction, temps écoulé dit, écran gardé allumé pendant la partie.
import { doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const { monter } = doublerEcrans(jest, { parametres: { id: '9' }, routeur: {} });

let mockDirect;
jest.doMock('../src/quiz/useDirect', () => ({ __esModule: true, default: () => mockDirect }));
const mockAllume = jest.fn();
jest.doMock('../src/direct/ecranAllume', () => ({ __esModule: true, default: mockAllume }));

const QuizDirect = require('../src/app/quiz-direct/[id]').default;
const ECOULE = 'Temps écoulé. La correction arrive.';
const question = { type: 'reponse_courte', enonce: 'Capitale du Maroc ?' };
const vue = { titre: 'Révision', etape: 'question', index: 0, total: 3, points: 0, joueurs: 2, repondu: false, question };
const ouvrir = (plus = {}, etat = {}) => {
  mockDirect = { vue: { ...vue, ...plus }, restant: 12, valeur: 'Rabat', changer: jest.fn(), envoyer: jest.fn(), envoi: false, erreur: null, termine: false, ...etat };
  return monter(QuizDirect);
};
const valider = (rendu) => /Valider/.test(texteEcrit(rendu));

beforeEach(() => jest.clearAllMocks());

test('à la correction, l’explication du prof se lit ; jamais pendant la question', async () => {
  const correction = { etape: 'correction', bonne_reponse: ['Rabat'], explication: 'Rabat depuis 1912.' };
  expect(texteEcrit(await ouvrir(correction))).toContain('Rabat depuis 1912.');
  expect(texteEcrit(await ouvrir({ explication: 'Rabat depuis 1912.' }))).not.toContain('Rabat depuis 1912.');
});

test('à zéro sans réponse, l’écran dit que le temps est écoulé à la place de « Valider »', async () => {
  let rendu = await ouvrir();
  expect(valider(rendu)).toBe(true);
  expect(texteEcrit(rendu)).not.toContain(ECOULE);
  rendu = await ouvrir({}, { restant: 0 });
  expect(texteEcrit(rendu)).toContain(ECOULE);
  expect(valider(rendu)).toBe(false);
  // Réponse donnée, ou en train de partir : elle n'est pas arrivée trop tard
  expect(texteEcrit(await ouvrir({ repondu: true }, { restant: 0 }))).not.toContain(ECOULE);
  expect(texteEcrit(await ouvrir({}, { restant: 0, envoi: true }))).not.toContain(ECOULE);
});

test('l’écran reste allumé pendant la partie, plus après', async () => {
  await ouvrir({ etape: 'attente', question: undefined });
  expect(mockAllume).toHaveBeenLastCalledWith(true);
  await ouvrir({ etape: 'termine', question: undefined, classement: [] });
  expect(mockAllume).toHaveBeenLastCalledWith(false);
  await ouvrir({}, { termine: true });
  expect(mockAllume).toHaveBeenLastCalledWith(false);
});
