// Rôle : formulaires de l'enseignant à un groupe (MOB-23 lot 5, sondages EC-9) : contrôle partagé, envoi, école fermée, seuil d'anonymat, clôture.
import { clore, creerSondage, finDans, lireSondages, statistiques, verifier } from '../src/enseignant/formulaires/api';

jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const { planner } = require('../src/api/client');

beforeEach(() => planner.mockReset());

const JOUR = '2026-12-25';

test('le contrôle partagé avec le serveur refuse avec son motif', () => {
  expect(verifier({ question: 'ab', choix: ['A', 'B'] }, JOUR)).toEqual({ motif: 'question' });
  expect(verifier({ question: 'Quel créneau ?', choix: ['A'] }, JOUR)).toEqual({ motif: 'nombreChoix' });
  expect(verifier({ question: 'Quel créneau ?', choix: ['A', ' '] }, JOUR)).toEqual({ motif: 'choix' });
  expect(verifier({ question: 'Quel créneau ?', choix: ['Lundi', 'lundi'] }, JOUR)).toEqual({ motif: 'doublon' });
  expect(verifier({ question: 'Quel créneau ?', choix: ['A', 'B'], ferme_le: '2026-12-24' }, JOUR)).toEqual({ motif: 'date' });
  expect(verifier({ question: ' Quel créneau ? ', choix: [' Lundi', 'Mardi '], ferme_le: null }, JOUR)).toEqual({ sondage: { question: 'Quel créneau ?', choix: ['Lundi', 'Mardi'], ferme_le: null } });
});

test('les dates de fin proposées sont des jours de l’école', () => {
  expect(finDans(null)).toBeNull();
  expect(finDans(3, new Date(2026, 11, 30, 10))).toBe('2027-01-02');
});

test('envoyer à la classe, lire, clore : les routes EC-9', async () => {
  planner.mockResolvedValue({});
  await creerSondage(4, 12, { question: 'Quel créneau ?', choix: ['A', 'B'], ferme_le: null });
  expect(planner).toHaveBeenLastCalledWith('/classes/4/12/sondages', { method: 'POST', body: { question: 'Quel créneau ?', choix: ['A', 'B'], ferme_le: null } });
  await clore(30);
  expect(planner).toHaveBeenLastCalledWith('/sondages/30/cloture', { method: 'POST' });
});

test('l’école a fermé les sondages : actif faux, aucune liste', async () => {
  planner.mockResolvedValueOnce({ actif: false, gere: true, sondages: [] });
  expect(await lireSondages(4, 12)).toEqual({ actif: false, gere: true, sondages: [] });
  expect(planner).toHaveBeenLastCalledWith('/classes/4/12/sondages');
  planner.mockResolvedValueOnce(null);
  expect(await lireSondages(4, 12)).toEqual({ actif: false, gere: false, sondages: [] });
});

test('sous 3 réponses en ligne, la répartition reste cachée ; au-dessus, la part de chaque choix', () => {
  const cache = statistiques({ question: 'Q', ferme_le: null, clos_le: null, reponses: 2, effectif: 25, choix: [{ id_choix: 1, libelle: 'A', reponses: null, total: null, papier: 0 }, { id_choix: 2, libelle: 'B', reponses: null, total: null, papier: 0 }] }, JOUR);
  expect(cache).toMatchObject({ ouvert: true, reponses: 2, effectif: 25, visible: false });
  expect(cache.choix.map((c) => c.part)).toEqual([null, null]);

  const visible = statistiques({ question: 'Q', ferme_le: '2026-12-20', clos_le: null, reponses: 4, effectif: 25, choix: [{ id_choix: 1, libelle: 'A', reponses: 3, total: 3 }, { id_choix: 2, libelle: 'B', reponses: 1, total: 1 }] }, JOUR);
  expect(visible).toMatchObject({ ouvert: false, visible: true });
  expect(visible.choix).toEqual([{ id_choix: 1, libelle: 'A', voix: 3, part: 75 }, { id_choix: 2, libelle: 'B', voix: 1, part: 25 }]);
});
