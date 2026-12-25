// Rôle : Mes quiz de l'enseignant (MOB-16 lot 6) : liste filtrée, ouverture d'une passation, refus de relecture, synthèse sans nom, fermeture.
import { fermerPassation, listerPassations, listerQuiz, ouvrirPassation } from '../src/enseignant/quiz/api';
import { estOuverte, estRefusRelecture, etatOuverture, fermetureDans, pourcent, syntheseDe } from '../src/enseignant/quiz/passation';

jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const { planner } = require('../src/api/client');

beforeEach(() => planner.mockReset());

test('la liste ne garde que les quiz notés, hors archives', async () => {
  planner.mockResolvedValueOnce([
    { id_questionnaire: 1, titre: 'Quiz', nature: 'quiz', archive: false },
    { id_questionnaire: 2, titre: 'Questionnaire', nature: 'questionnaire', archive: false },
    { id_questionnaire: 3, titre: 'Ancien', nature: 'quiz', archive: true },
    { id_questionnaire: 4, titre: 'Sans nature' },
  ]);
  expect((await listerQuiz()).map((q) => q.id_questionnaire)).toEqual([1, 4]);
  expect(planner).toHaveBeenCalledWith('/studio-quiz/questionnaires');
});

test('ouvrir une passation envoie le groupe, et la fermeture seulement si elle est choisie', async () => {
  planner.mockResolvedValue({ id_session: 9, code: 'ABC234' });
  await ouvrirPassation(5, { idGroupe: 12 });
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questionnaires/5/sessions', { method: 'POST', body: { id_groupe: 12 } });
  const fermeture = fermetureDans(24, new Date('2026-12-25T10:00:00Z'));
  expect(fermeture).toBe('2026-12-26T10:00:00.000Z');
  await ouvrirPassation(5, { idGroupe: 12, fermeture });
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questionnaires/5/sessions', { method: 'POST', body: { id_groupe: 12, fermeture } });
  expect(fermetureDans(null)).toBeNull();
});

test('un quiz non prêt dit pourquoi : génération, vide, questions à relire', () => {
  expect(etatOuverture({ generation: { statut: 'en_cours' }, questions: [{}] })).toEqual({ pret: false, motif: 'generation' });
  expect(etatOuverture({ questions: [] })).toEqual({ pret: false, motif: 'vide' });
  expect(etatOuverture({ questions: [{ a_relire: true }, { a_relire: true }, { a_relire: false }] })).toEqual({ pret: false, motif: 'relire', nombre: 2 });
  expect(etatOuverture({ questions: [{ a_relire: false }] })).toEqual({ pret: true });
  // Depuis la liste : les compteurs du serveur
  expect(etatOuverture({ nb_questions: 3, a_relire: 1 })).toEqual({ pret: false, motif: 'relire', nombre: 1 });
});

test('le refus 409 QUESTIONS_A_RELIRE du serveur est reconnu', () => {
  expect(estRefusRelecture({ statut: 409, code: 'QUESTIONS_A_RELIRE' })).toBe(true);
  expect(estRefusRelecture({ statut: 409, code: 'AUTRE' })).toBe(false);
  expect(estRefusRelecture({ statut: 400, code: 'QUESTIONS_A_RELIRE' })).toBe(false);
});

test('la synthèse ne garde ni les copies, ni les noms, ni les e-mails', () => {
  const resultats = {
    session: { id_session: 9, id_questionnaire: 5, titre: 'Chapitre 3', code: 'ABC234', statut: 'ouverte', copies_rendues: 2, copies_en_cours: 1 },
    copies: [{ id_tentative: 1, etudiant: { nom: 'Exemple', prenom: 'Personne', email: 'personne@exemple.test' }, pourcentage: 80 }],
    statistiques: { copies: 2, moyenne: 72.5, mediane: 72.5, min: 65, max: 80, ecart_type: 7.5, taux_reussite: 50 },
    questions: [{ id_question: 3, enonce: 'Combien ?', reponses: 2, facilite: 50, sans_reponse: 0, a_corriger: 1 }],
    questions_saisie: [{ id_question: 3, donnees: { bonne: 'o1' } }],
  };
  const s = syntheseDe(resultats);
  const texte = JSON.stringify(s);
  expect(texte).not.toMatch(/Exemple|Personne|exemple\.test|"copies":\[|questions_saisie|etudiant/);
  expect(s.session).toMatchObject({ rendues: 2, enCours: 1, code: 'ABC234' });
  expect(s.statistiques).toMatchObject({ moyenne: 72.5, reussite: 50, copies: 2 });
  expect(s.questions).toEqual([{ id_question: 3, rang: 1, enonce: 'Combien ?', reponses: 2, facilite: 50, sansReponse: 0, aCorriger: 1 }]);
  expect(syntheseDe({}).questions).toEqual([]);
});

test('pourcentages lisibles en français et en anglais', () => {
  expect(pourcent(72.5, 'fr')).toBe('72,5 %');
  expect(pourcent(72.5, 'en')).toBe('72.5%');
  expect(pourcent(null)).toBe('—');
});

test('les passations : liste, ouverte ou non, fermeture', async () => {
  planner.mockResolvedValueOnce([{ id_session: 1 }]);
  expect(await listerPassations()).toEqual([{ id_session: 1 }]);
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/sessions');
  planner.mockResolvedValueOnce(null);
  expect(await listerPassations(5)).toEqual([]);
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/sessions?id_questionnaire=5');
  planner.mockResolvedValueOnce({ statut: 'fermee' });
  await fermerPassation(9);
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/sessions/9', { method: 'PUT', body: { statut: 'fermee' } });
  expect(estOuverte({ statut: 'ouverte', fermeture: null })).toBe(true);
  expect(estOuverte({ statut: 'ouverte', fermeture: '2000-01-01T00:00:00Z' })).toBe(false);
  expect(estOuverte({ statut: 'fermee' })).toBe(false);
});
