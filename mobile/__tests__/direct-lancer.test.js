// Rôle : lancer un quiz ouvre le pilotage avec le code (MOB-23, lot 1) ; le QR d'une partie de jeu mène à la partie.
import { lancerQuiz, lienQrJeu, lienQrQuiz } from '../src/direct/lancer';

jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/config', () => ({ origine: () => 'https://ecole.test' }));

const { planner } = require('../src/api/client');

beforeEach(() => planner.mockReset());

test('lancer un quiz ouvre le pilotage avec le code', async () => {
  planner.mockResolvedValueOnce({ id_session: 7, code: 'ABC234', titre: 'Révision' });
  const suite = await lancerQuiz({ idQuestionnaire: 3, idGroupe: 10 });
  expect(planner).toHaveBeenCalledWith('/quiz-direct', { method: 'POST', body: { id_questionnaire: 3, id_groupe: 10 } });
  expect(suite).toEqual({ chemin: '/direct/quiz/7', code: 'ABC234' });
  expect(lienQrQuiz('ABC234')).toBe('https://ecole.test/quiz/code/ABC234');
});

test('le QR d’une partie de jeu lancée sur ordinateur mène à la partie', () => {
  expect(lienQrJeu('JKMNPQ')).toBe('https://ecole.test/jeux/session/JKMNPQ');
});
