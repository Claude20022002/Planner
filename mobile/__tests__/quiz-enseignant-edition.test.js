// Rôle : QCM à la main et relecture d'une question de l'IA (MOB-23 lot 5) : corps envoyé, contrôles, actions de relecture.
import { ajouterQuestion, marquerRelue, modifierQuestion, regenererQuestion, supprimerQuestion } from '../src/enseignant/quiz/api';
import { ajouterOption, basculerBonne, brouillonVide, changerType, depuisQuestion, ecrireOption, estModifiable, retirerOption, verifier, versQuestion } from '../src/enseignant/quiz/question';

jest.mock('../src/api/client', () => ({ planner: jest.fn() }));

const { planner } = require('../src/api/client');

beforeEach(() => planner.mockReset());

const rempli = (type) => {
  let b = brouillonVide(type);
  b = { ...b, enonce: 'Quelle couche gère le routage ?' };
  b.options.forEach((o, i) => {
    b = ecrireOption(b, o.id, `Réponse ${i + 1}`);
  });
  return b;
};

test('un QCM à choix unique : une seule bonne réponse, 1 point, corps valide', () => {
  let b = rempli('choix_unique');
  expect(verifier(b)).toEqual({ ok: false, motif: 'bonne' });
  b = basculerBonne(b, 'o2');
  b = basculerBonne(b, 'o3');
  expect(b.bonnes).toEqual(['o3']);
  expect(verifier(b)).toEqual({ ok: true });
  const corps = versQuestion(b);
  expect(corps).toMatchObject({ type: 'choix_unique', points: 1, explication: null, donnees: { bonne: 'o3' } });
  expect(corps.donnees.options).toHaveLength(4);
});

test('un QCM à choix multiple garde au moins une mauvaise réponse', () => {
  let b = rempli('choix_multiple');
  for (const o of b.options) b = basculerBonne(b, o.id);
  expect(verifier(b)).toEqual({ ok: false, motif: 'mauvaise' });
  b = basculerBonne(b, 'o4');
  expect(verifier(b).ok).toBe(true);
  expect(versQuestion(b).donnees).toMatchObject({ bonnes: ['o1', 'o2', 'o3'], annoncer_nombre: true });
});

test('vrai ou faux, énoncé trop court, réponses vides ou en double', () => {
  const vf = { ...brouillonVide('vrai_faux'), enonce: 'Le TCP est fiable.', reponse: false };
  expect(verifier(vf).ok).toBe(true);
  expect(versQuestion(vf).donnees).toEqual({ reponse: false });
  expect(verifier({ ...vf, enonce: 'ab' })).toEqual({ ok: false, motif: 'enonce' });
  const vide = basculerBonne({ ...brouillonVide('choix_unique'), enonce: 'Une question ?' }, 'o1');
  expect(verifier(vide)).toEqual({ ok: false, motif: 'option' });
  let double = basculerBonne(rempli('choix_unique'), 'o1');
  double = ecrireOption(double, 'o2', 'réponse 1');
  expect(verifier(double)).toEqual({ ok: false, motif: 'doublon' });
});

test('les réponses restent entre 2 et 8, et un id libre est donné', () => {
  let b = brouillonVide('choix_unique');
  b = retirerOption(b, 'o1');
  b = retirerOption(b, 'o2');
  b = retirerOption(b, 'o3');
  expect(b.options.map((o) => o.id)).toEqual(['o3', 'o4']);
  b = ajouterOption(b);
  expect(b.options.map((o) => o.id)).toEqual(['o3', 'o4', 'o1']);
  for (let i = 0; i < 10; i += 1) b = ajouterOption(b);
  expect(b.options).toHaveLength(8);
});

test('relire une question de l’IA garde son média, son extrait et ses points', () => {
  const origine = {
    id_question: 40,
    type: 'choix_unique',
    enonce: 'Question proposée',
    points: 2,
    explication: 'Parce que.',
    id_media: 7,
    extrait: { debut: 3, fin: 9 },
    duree_s: 30,
    donnees: { options: [{ id: 'o1', texte: 'A' }, { id: 'o2', texte: 'B' }], bonne: 'o2' },
    a_relire: true,
    origine: 'ia',
  };
  const b = depuisQuestion(origine);
  expect(b).toMatchObject({ type: 'choix_unique', bonnes: ['o2'], explication: 'Parce que.' });
  const corps = versQuestion({ ...b, enonce: 'Question corrigée' }, origine);
  expect(corps).toMatchObject({ enonce: 'Question corrigée', points: 2, id_media: 7, extrait: { debut: 3, fin: 9 }, duree_s: 30 });
  expect(verifier(b, origine).ok).toBe(true);
});

test('changer de type garde l’énoncé ; seuls les types à choix se modifient sur le téléphone', () => {
  const b = changerType({ ...rempli('choix_multiple'), bonnes: ['o1', 'o2'] }, 'choix_unique');
  expect(b).toMatchObject({ type: 'choix_unique', enonce: 'Quelle couche gère le routage ?', bonnes: ['o1'] });
  expect(estModifiable({ type: 'vrai_faux' })).toBe(true);
  expect(estModifiable({ type: 'association' })).toBe(false);
});

test('les routes de la relecture et de l’ajout', async () => {
  planner.mockResolvedValue({});
  await ajouterQuestion(5, { type: 'vrai_faux' });
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questionnaires/5/questions', { method: 'POST', body: { type: 'vrai_faux' } });
  await modifierQuestion(40, { type: 'vrai_faux' });
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questions/40', { method: 'PUT', body: { type: 'vrai_faux' } });
  await marquerRelue(40);
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questions/40/relue', { method: 'POST' });
  await regenererQuestion(40);
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questions/40/regenerer', { method: 'POST' });
  await supprimerQuestion(40);
  expect(planner).toHaveBeenLastCalledWith('/studio-quiz/questions/40', { method: 'DELETE' });
});
