// Rôle : l'éditeur d'un quiz façon Google Forms (MOB-25, lot B) : une carte ouverte à la fois, enregistrée quand on la quitte, tous les types, actions, onglets.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = { id: '5' };
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
jest.doMock('../src/verre/Feuille', () => ({ __esModule: true, default: ({ children }) => children }));
const mockApi = {
  lireQuiz: jest.fn(), lireIa: jest.fn(async () => null), ajouterQuestion: jest.fn(), modifierQuestion: jest.fn(), supprimerQuestion: jest.fn(async () => null),
  dupliquerQuestion: jest.fn(), ordonnerQuestions: jest.fn(), modifierQuiz: jest.fn(), marquerRelue: jest.fn(), regenererQuestion: jest.fn(),
  listerPassations: jest.fn(async () => []), lireResultats: jest.fn(),
};
jest.doMock('../src/enseignant/quiz/api', () => mockApi);
jest.doMock('../src/classes/api', () => ({ chargerMesClasses: jest.fn(async () => [{ id_groupe: 10, nom_groupe: 'Groupe A', nom_cours: 'Réseaux' }]) }));

const REGLAGES = { duree_min: 0, melanger_questions: false, melanger_options: true, navigation: 'libre', correction: 'fin', notation_partielle: true, seuil_reussite: 70, tentatives_max: 1 };
const qcm = (id, enonce) => ({ id_question: id, type: 'choix_unique', enonce, points: 1, explication: null, id_media: null, extrait: null, duree_s: null, origine: 'manuel', a_relire: false, donnees: { options: [{ id: 'o1', texte: 'Oui' }, { id: 'o2', texte: 'Non' }], bonne: 'o1' } });
let quiz;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  quiz = { id_questionnaire: 5, titre: 'Révision', description: null, reglages: REGLAGES, questions: [qcm(1, 'Première ?'), qcm(2, 'Deuxième ?')] };
  mockApi.lireQuiz.mockImplementation(async () => quiz);
  mockApi.modifierQuestion.mockImplementation(async (id, corps) => ({ ...qcm(id, corps.enonce), ...corps }));
  mockApi.ajouterQuestion.mockImplementation(async (_, corps) => ({ ...qcm(9, corps.enonce), ...corps }));
  mockApi.ordonnerQuestions.mockImplementation(async (_, ids) => ({ ...quiz, questions: ids.map((id) => qcm(id, `Question ${id}`)) }));
  mockApi.modifierQuiz.mockImplementation(async (_, champs) => ({ ...quiz, ...champs, reglages: { ...REGLAGES, ...champs.reglages } }));
});
afterEach(() => Alert.alert.mockRestore());

const ouvrir = () => monter(require('../src/app/quiz-enseignant/[id]').default);
const toucher = async (rendu, libelle) => {
  const cible = libelle instanceof RegExp ? rendu.root.findAll((n) => typeof n.props.onPress === 'function' && libelle.test(n.props.accessibilityLabel ?? ''))[0] : bouton(rendu, libelle);
  if (!cible) throw new Error(`introuvable : ${libelle}`);
  await act(async () => { await cible.props.onPress(); });
};
const champ = (rendu, libelle) => rendu.root.findAll((n) => n.props.accessibilityLabel === libelle && typeof n.props.onChangeText === 'function')[0];
const ecrire = (rendu, libelle, texte) => act(async () => { champ(rendu, libelle).props.onChangeText(texte); });

test('toucher une autre question enregistre celle qu’on quitte, et une seule reste ouverte', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, /^Question 1\. Première/);
  await ecrire(rendu, 'Énoncé', 'Première corrigée ?');
  await toucher(rendu, /^Question 2\. Deuxième/);
  expect(mockApi.modifierQuestion).toHaveBeenCalledTimes(1);
  expect(mockApi.modifierQuestion).toHaveBeenCalledWith(1, expect.objectContaining({ enonce: 'Première corrigée ?' }));
  expect(champ(rendu, 'Énoncé').props.value).toBe('Deuxième ?');
  expect(texteEcrit(rendu)).toContain('Première corrigée ?');
});

test('une question non modifiée se ferme sans rien envoyer', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, /^Question 1\. /);
  await toucher(rendu, 'Terminé');
  expect(mockApi.modifierQuestion).not.toHaveBeenCalled();
  expect(champ(rendu, 'Énoncé')).toBeUndefined();
});

test('incomplète, la carte reste ouverte avec la raison ; quitter l’écran demande', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, /^Question 1\. /);
  await ecrire(rendu, 'Réponse 2', '');
  await toucher(rendu, 'Donner aux étudiants').catch(() => {});
  await toucher(rendu, 'Paramètres');
  expect(texteEcrit(rendu)).toContain('Chaque réponse doit avoir un texte.');
  expect(champ(rendu, 'Énoncé')).toBeDefined();
  await toucher(rendu, 'Retour');
  expect(routeur.back).not.toHaveBeenCalled();
  expect(Alert.alert).toHaveBeenCalledWith('Quitter sans enregistrer ?', expect.any(String), expect.any(Array));
  await act(async () => { Alert.alert.mock.calls[0][2].find((b) => b.style === 'destructive').onPress(); });
  expect(routeur.back).toHaveBeenCalledTimes(1);
});

test('un envoi raté garde ce qui est écrit et le dit', async () => {
  mockApi.modifierQuestion.mockRejectedValue({ code: 'RESEAU', statut: 0 });
  const rendu = await ouvrir();
  await toucher(rendu, /^Question 1\. /);
  await ecrire(rendu, 'Énoncé', 'Texte à garder ?');
  await toucher(rendu, 'Terminé');
  expect(champ(rendu, 'Énoncé').props.value).toBe('Texte à garder ?');
  expect(parEtiquette(rendu, 'Terminé').length).toBeGreaterThan(0);
  expect(mockApi.modifierQuestion).toHaveBeenCalledTimes(1);
});

test('« Question » propose tous les types et dit lesquels ne vont pas en direct', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une question');
  const { TYPES_TELEPHONE } = require('../src/enseignant/quiz/question');
  expect(TYPES_TELEPHONE).toHaveLength(9);
  const lus = rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'button').map((n) => n.props.accessibilityLabel);
  for (const nom of ['Choix unique', 'Cases à cocher', 'Vrai ou faux', 'Réponse courte', 'Nombre', 'Remise en ordre']) expect(lus.find((l) => l?.startsWith(`${nom}. `))).not.toContain('pas en direct');
  for (const nom of ['Association', 'Texte à trous', 'Réponse rédigée']) expect(lus.find((l) => l?.startsWith(`${nom}. `))).toContain('pas en direct');
});

test('ajouter une question « Nombre » : écrite, enregistrée, rangée à la fin', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une question');
  await toucher(rendu, /^Nombre\. /);
  await ecrire(rendu, 'Énoncé', 'Combien de jours dans une semaine ?');
  await toucher(rendu, 'Terminé');
  expect(texteEcrit(rendu)).toContain('Écrivez la bonne valeur, en chiffres.');
  await ecrire(rendu, 'Bonne valeur', '7');
  await toucher(rendu, 'Terminé');
  expect(mockApi.ajouterQuestion).toHaveBeenCalledWith('5', expect.objectContaining({ type: 'numerique', points: 1, donnees: { valeur: 7, tolerance: 0, unite: null } }));
  expect(parEtiquette(rendu, /^Question 3\. Combien de jours/).length).toBeGreaterThan(0);
});

test('une carte neuve jamais touchée disparaît sans message', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une question');
  await toucher(rendu, /^Vrai ou faux\. /);
  await toucher(rendu, 'Terminé');
  expect(mockApi.ajouterQuestion).not.toHaveBeenCalled();
  expect(champ(rendu, 'Énoncé')).toBeUndefined();
});

test('dupliquer range la copie après l’original ; déplacer envoie l’ordre complet', async () => {
  mockApi.dupliquerQuestion.mockResolvedValue(qcm(8, 'Première ?'));
  const rendu = await ouvrir();
  await toucher(rendu, 'Dupliquer la question 1');
  expect(mockApi.ordonnerQuestions).toHaveBeenLastCalledWith('5', [1, 8, 2]);
  await toucher(rendu, 'Descendre la question 1');
  expect(mockApi.ordonnerQuestions).toHaveBeenLastCalledWith('5', [8, 1, 2]);
  const { ordreDeplace } = require('../src/enseignant/quiz/editeur/useEditeurQuiz');
  expect(ordreDeplace([1, 2], 1, -1)).toBeNull();
  expect(ordreDeplace([1, 2], 2, 1)).toBeNull();
});

test('supprimer demande d’abord, puis retire la question', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, 'Supprimer la question 2');
  expect(mockApi.supprimerQuestion).not.toHaveBeenCalled();
  await act(async () => { await Alert.alert.mock.calls[0][2].find((b) => b.style === 'destructive').onPress(); });
  expect(mockApi.supprimerQuestion).toHaveBeenCalledWith(2);
  expect(texteEcrit(rendu)).not.toContain('Deuxième ?');
});

test('une question de l’IA à relire empêche de donner le quiz, et dit pourquoi', async () => {
  quiz.questions[0] = { ...quiz.questions[0], a_relire: true, origine: 'ia' };
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('Relisez la question proposée par l’IA avant de donner le quiz.');
  expect(bouton(rendu, 'Donner aux étudiants')).toBeUndefined();
});

test('« Donner aux étudiants » garde la classe d’où l’on vient', async () => {
  parametres.groupe = '10';
  const rendu = await ouvrir();
  await toucher(rendu, 'Donner aux étudiants');
  expect(routeur.push).toHaveBeenCalledWith({ pathname: '/quiz-enseignant/donner/[id]', params: { id: '5', groupe: '10' } });
  delete parametres.groupe;
});

test('le titre s’enregistre en quittant le champ ; un titre vide revient à l’ancien', async () => {
  const rendu = await ouvrir();
  await ecrire(rendu, 'Titre du quiz', 'Révision du chapitre 3');
  await act(async () => { await champ(rendu, 'Titre du quiz').props.onEndEditing(); });
  expect(mockApi.modifierQuiz).toHaveBeenCalledWith('5', { titre: 'Révision du chapitre 3' });
  await ecrire(rendu, 'Titre du quiz', ' ');
  await act(async () => { await champ(rendu, 'Titre du quiz').props.onEndEditing(); });
  expect(mockApi.modifierQuiz).toHaveBeenCalledTimes(1);
  expect(champ(rendu, 'Titre du quiz').props.value).toBe('Révision du chapitre 3');
});

describe('Paramètres', () => {
  test('deux réglages touchés à la suite partent ensemble, sans les autres ; un refus remet l’ancien', async () => {
    const rendu = await ouvrir();
    await toucher(rendu, 'Paramètres');
    jest.useFakeTimers();
    await toucher(rendu, /^Après chaque question/);
    await act(async () => { rendu.root.findAll((n) => n.props.accessibilityLabel === 'Temps total' && n.props.onAccessibilityAction)[0].props.onAccessibilityAction({ nativeEvent: { actionName: 'increment' } }); });
    expect(mockApi.modifierQuiz).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(700); });
    expect(mockApi.modifierQuiz).toHaveBeenCalledTimes(1);
    expect(mockApi.modifierQuiz).toHaveBeenCalledWith('5', { reglages: { correction: 'immediate', duree_min: 5 } });
    mockApi.modifierQuiz.mockRejectedValue({ statut: 500 });
    await toucher(rendu, /^Rien/);
    await act(async () => { jest.advanceTimersByTime(700); });
    jest.useRealTimers();
    expect(parEtiquette(rendu, /^Après chaque question/)[0].props.accessibilityState).toEqual({ checked: true });
  });

  test('un réglage en attente part quand on quitte l’onglet', async () => {
    const rendu = await ouvrir();
    await toucher(rendu, 'Paramètres');
    await toucher(rendu, /^Le score seulement/);
    await toucher(rendu, 'Questions');
    expect(mockApi.modifierQuiz).toHaveBeenCalledWith('5', { reglages: { correction: 'score' } });
  });
});

describe('Réponses', () => {
  test('jamais donné : l’écran le dit', async () => {
    const rendu = await ouvrir();
    await toucher(rendu, 'Réponses');
    expect(texteEcrit(rendu)).toContain('Ce quiz n’a pas encore été donné.');
  });

  test('la réussite question par question, pour la classe la plus récente à faire seul', async () => {
    const passation = (id, autres) => ({ id_session: id, id_questionnaire: 5, titre: 'Révision', id_groupe: 10, mode: 'rythme', statut: 'fermee', cree_le: `2026-12-0${id}T09:00:00Z`, copies_rendues: 2, moyenne: 50, ...autres });
    mockApi.listerPassations.mockResolvedValue([passation(1), passation(3, { mode: 'direct', copies_rendues: 0, moyenne: null }), passation(2)]);
    mockApi.lireResultats.mockResolvedValue({ session: { copies_rendues: 2 }, statistiques: { copies: 2, moyenne: 50 }, questions: [{ id_question: 1, enonce: 'Première ?', reponses: 2, facilite: 50 }] });
    const rendu = await ouvrir();
    await toucher(rendu, 'Réponses');
    expect(mockApi.lireResultats).toHaveBeenCalledWith(2);
    expect(texteEcrit(rendu)).toContain('Réussite, Groupe A');
    expect(parEtiquette(rendu, /^1\. Première \?\. Réussite : 50.%\. 2 réponses$/).length).toBeGreaterThan(0);
  });
});
