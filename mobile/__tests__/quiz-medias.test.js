// Rôle : l'image d'une question depuis le téléphone (MOB-29, étape 1) : ajouter, changer, retirer, décrire ; ce qu'on écrit pendant l'envoi reste ; refus, coupure, jeton expiré.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '5' };
const { act, monter } = doublerEcrans(jest, { parametres });
jest.doMock('../src/verre/Feuille', () => ({ __esModule: true, default: ({ children }) => children }));
const mockApi = { lireQuiz: jest.fn(), lireIa: jest.fn(async () => null), ajouterQuestion: jest.fn(), modifierQuestion: jest.fn(), listerPassations: jest.fn(async () => []) };
jest.doMock('../src/enseignant/quiz/api', () => mockApi);
jest.doMock('../src/classes/api', () => ({ chargerMesClasses: jest.fn(async () => []) }));
const mockPlanner = jest.fn();
const mockRenouveler = jest.fn(async () => true);
class mockErreurApi extends Error {
  constructor(statut, message, code) { super(message); this.statut = statut; this.code = code; }
}
jest.doMock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), renouvelerJetons: () => mockRenouveler(), entetesAuthentifies: () => ({ Authorization: 'Bearer essai' }), ErreurApi: mockErreurApi }));
jest.doMock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api', configurationSure: () => true, origine: () => 'https://planner.test' }));
const mockEnvoi = jest.fn();
jest.doMock('../src/api/envoiFichier', () => ({ __esModule: true, default: (...a) => mockEnvoi(...a) }));
class mockChoixRefuse extends Error {}
const mockDepot = { prendrePhoto: jest.fn(), choisirPhoto: jest.fn(), ChoixRefuse: mockChoixRefuse };
jest.doMock('../src/justificatifs/depot', () => mockDepot);
class mockTropLourde extends Error {}
jest.doMock('../src/stage/photo', () => ({ PhotoTropLourde: mockTropLourde }));
const mockEffacer = jest.fn();
jest.doMock('../src/fichiers/copies', () => ({ ...jest.requireActual('../src/fichiers/copies'), effacerCopie: (...a) => mockEffacer(...a) }));
let mockOctets = [255, 216, 255];
jest.doMock('expo-file-system', () => ({ File: class { async bytes() { return mockOctets; } }, Directory: class {}, Paths: { cache: { uri: 'file:///cache/' } } }));

const IMAGE = { uri: 'file:///cache/ImageManipulator/a.jpg', type: 'image/jpeg', octets: 3 };
const media = (id, plus = {}) => ({ id_media: id, type: 'image', nom: `image-${id}.jpg`, taille: 2048, description: null, ...plus });
const qcm = (id, plus = {}) => ({ id_question: id, type: 'choix_unique', enonce: `Question ${id} ?`, points: 1, explication: null, id_media: null, extrait: null, duree_s: null, origine: 'manuel', a_relire: false, donnees: { options: [{ id: 'o1', texte: 'Oui' }, { id: 'o2', texte: 'Non' }], bonne: 'o1' }, ...plus });
let questions;
let bibliotheque;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockOctets = [255, 216, 255];
  questions = [qcm(1), qcm(2)];
  bibliotheque = [media(3, { description: 'Un pont' }), media(4), media(6, { type: 'video', nom: 'cours.mp4' })];
  mockApi.lireQuiz.mockImplementation(async () => ({ id_questionnaire: 5, titre: 'Révision', description: null, reglages: {}, questions }));
  mockApi.modifierQuestion.mockImplementation(async (id, corps) => qcm(id, corps));
  mockPlanner.mockImplementation(async (chemin, options) => (options?.method === 'PUT' ? media(3, options.body) : { medias: bibliotheque, utilise: 0, quota: 1 }));
  mockDepot.prendrePhoto.mockResolvedValue(IMAGE);
  mockDepot.choisirPhoto.mockResolvedValue(IMAGE);
  mockEnvoi.mockResolvedValue({ statut: 201, ok: true, donnees: media(9) });
});
afterEach(() => Alert.alert.mockRestore());

const ouvrir = async (rang = 1) => {
  const rendu = await monter(require('../src/app/quiz-enseignant/[id]').default);
  const carte = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && new RegExp(`^Question ${rang}\\. `).test(n.props.accessibilityLabel ?? ''))[0];
  await act(async () => { await carte.props.onPress(); });
  return rendu;
};
const toucher = async (rendu, libelle) => {
  const cible = bouton(rendu, libelle);
  if (!cible) throw new Error(`introuvable : ${libelle}`);
  await act(async () => { await cible.props.onPress(); });
};
/** Un envoi qui ne finit pas encore : on ne l'attend pas. */
const lancer = (rendu, libelle) => act(async () => { bouton(rendu, libelle).props.onPress(); });
const champ = (rendu, libelle) => rendu.root.findAll((n) => n.props.accessibilityLabel === libelle && typeof n.props.onChangeText === 'function')[0];
const ecrire = (rendu, libelle, texte) => act(async () => { champ(rendu, libelle).props.onChangeText(texte); });
const enregistree = () => mockApi.modifierQuestion.mock.calls[0]?.[1];

test.each([['Prendre une photo', 'prendrePhoto'], ['Choisir une photo', 'choisirPhoto']])('« %s » : l’image part telle quelle, et la question la garde', async (libelle, source) => {
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await toucher(rendu, libelle);
  expect(mockDepot[source]).toHaveBeenCalledTimes(1);
  expect(mockEnvoi).toHaveBeenCalledWith(expect.objectContaining({ url: 'https://planner.test/api/studio-quiz/medias?nom=image.jpg', methode: 'POST', entetes: expect.objectContaining({ 'Content-Type': 'image/jpeg', Authorization: 'Bearer essai' }) }));
  expect(mockEffacer).toHaveBeenCalledWith(IMAGE.uri);
  expect(parEtiquette(rendu, 'Image de la question').length).toBeGreaterThan(0);
  await toucher(rendu, 'Terminé');
  expect(enregistree()).toMatchObject({ id_media: 9, extrait: null });
  expect(enregistree()).not.toHaveProperty('description_media');
});

test('ce qui s’écrit pendant l’envoi reste, et la carte attend l’image', async () => {
  let finir;
  mockEnvoi.mockReturnValue(new Promise((r) => { finir = r; }));
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await lancer(rendu, 'Choisir une photo');
  await ecrire(rendu, 'Énoncé', 'Que montre cette image ?');
  await toucher(rendu, 'Terminé');
  expect(mockApi.modifierQuestion).not.toHaveBeenCalled();
  expect(texteEcrit(rendu)).toContain('Attendez que l’image soit envoyée.');
  await act(async () => { finir({ statut: 201, ok: true, donnees: media(9) }); });
  await toucher(rendu, 'Terminé');
  expect(enregistree()).toMatchObject({ enonce: 'Que montre cette image ?', id_media: 9 });
});

test('un envoi refusé ne laisse pas « Attendez » à l’écran', async () => {
  let refuser;
  mockEnvoi.mockReturnValue(new Promise((r) => { refuser = r; }));
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await lancer(rendu, 'Choisir une photo');
  await toucher(rendu, 'Terminé');
  await act(async () => { refuser({ statut: 400, ok: false }); });
  expect(texteEcrit(rendu)).not.toContain('Attendez que');
  expect(texteEcrit(rendu)).toContain('L’image n’a pas été envoyée');
});

test('fermer l’écran pendant l’envoi l’arrête', async () => {
  let signal;
  mockEnvoi.mockImplementation((o) => { signal = o.signal; return new Promise(() => {}); });
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await lancer(rendu, 'Choisir une photo');
  await act(async () => rendu.unmount());
  expect(signal.aborted).toBe(true);
});

test('« Mes images » ne montre que les images ; celle choisie se pose sans nouvel envoi', async () => {
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await toucher(rendu, 'Mes images');
  expect(texteEcrit(rendu)).not.toContain('cours.mp4');
  await toucher(rendu, 'Un pont. 2 Ko');
  await toucher(rendu, 'Terminé');
  expect(mockEnvoi).not.toHaveBeenCalled();
  expect(enregistree()).toMatchObject({ id_media: 3 });
  expect(mockPlanner.mock.calls.some(([, o]) => o?.method === 'PUT')).toBe(false);
});

test('la description part sur le média avant la question ; inchangée, rien ne part', async () => {
  questions = [qcm(1, { id_media: 3 })];
  const rendu = await ouvrir();
  expect(champ(rendu, 'Description de l’image (facultative)').props.value).toBe('Un pont');
  await ecrire(rendu, 'Description de l’image (facultative)', ' Un pont suspendu ');
  await toucher(rendu, 'Terminé');
  expect(mockPlanner).toHaveBeenCalledWith('/studio-quiz/medias/3', { method: 'PUT', body: { description: 'Un pont suspendu' } });
  expect(enregistree()).toMatchObject({ id_media: 3 });
});

test('retirer l’image vide le média de la question', async () => {
  questions = [qcm(1, { id_media: 3 })];
  const rendu = await ouvrir();
  await toucher(rendu, 'Retirer l’image de la question');
  await toucher(rendu, 'Terminé');
  expect(enregistree()).toMatchObject({ id_media: null, extrait: null });
});

test('une vidéo du site garde son extrait si on n’y touche pas, et le perd quand on la change', async () => {
  questions = [qcm(1, { id_media: 6, extrait: { debut: 5, fin: 20 } })];
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('cours.mp4');
  expect(champ(rendu, 'Description de l’image (facultative)')).toBeUndefined();
  await ecrire(rendu, 'Énoncé', 'Énoncé changé ?');
  await toucher(rendu, 'Terminé');
  expect(enregistree()).toMatchObject({ id_media: 6, extrait: { debut: 5, fin: 20 } });
  const { depuisQuestion, versQuestion } = require('../src/enseignant/quiz/question');
  expect(versQuestion({ ...depuisQuestion(questions[0]), id_media: 9 }, questions[0])).toMatchObject({ id_media: 9, extrait: null });
});

test('changer de type garde l’image', () => {
  const { changerType, depuisQuestion } = require('../src/enseignant/quiz/question');
  expect(changerType({ ...depuisQuestion(qcm(1, { id_media: 3 })), description_media: 'Un pont' }, 'vrai_faux')).toMatchObject({ id_media: 3, description_media: 'Un pont' });
});

test('la carte fermée dit qu’il y a une image, un son ou une vidéo', async () => {
  questions = [qcm(1, { id_media: 3 }), qcm(2, { id_media: 6 }), qcm(3)];
  const rendu = await monter(require('../src/app/quiz-enseignant/[id]').default);
  expect(texteEcrit(rendu)).toContain('Avec une image');
  expect(texteEcrit(rendu)).toContain('Avec une vidéo');
  expect(mockPlanner).toHaveBeenCalledTimes(1);
});

test('un jeton expiré se renouvelle, et l’image repart une seule fois', async () => {
  mockEnvoi.mockResolvedValueOnce({ statut: 401, ok: false });
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await toucher(rendu, 'Choisir une photo');
  expect(mockEnvoi).toHaveBeenCalledTimes(2);
  expect(parEtiquette(rendu, 'Image de la question').length).toBeGreaterThan(0);
});

test.each([
  ['appareil refusé', () => mockDepot.prendrePhoto.mockRejectedValue(new mockChoixRefuse()), 'Planner n’a pas accès à l’appareil photo'],
  ['image trop lourde', () => mockDepot.prendrePhoto.mockRejectedValue(new mockTropLourde()), 'trop lourde'],
  ['espace plein', () => mockEnvoi.mockResolvedValue({ statut: 413, ok: false, code: 'QUOTA_MEDIAS' }), 'est plein'],
  ['refus du serveur', () => mockEnvoi.mockResolvedValue({ statut: 400, ok: false }), 'L’image n’a pas été envoyée'],
  ['réseau coupé', () => mockEnvoi.mockRejectedValue(new Error('coupé')), 'connexion'],
  ['fichier vide', () => { mockOctets = []; }, 'n’a pas pu être lue'],
])('%s : la raison s’affiche, la question reste sans image et le choix reste ouvert', async (_, preparer, phrase) => {
  preparer();
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await toucher(rendu, 'Prendre une photo');
  expect(texteEcrit(rendu)).toContain(phrase);
  expect(parEtiquette(rendu, 'Image de la question')).toHaveLength(0);
  expect(bouton(rendu, 'Prendre une photo')).toBeDefined();
});

test('renoncer au choix ne change rien', async () => {
  mockDepot.choisirPhoto.mockResolvedValue(null);
  const rendu = await ouvrir();
  await toucher(rendu, 'Ajouter une image');
  await toucher(rendu, 'Choisir une photo');
  await toucher(rendu, 'Annuler');
  await toucher(rendu, 'Terminé');
  expect(mockEnvoi).not.toHaveBeenCalled();
  expect(mockApi.modifierQuestion).not.toHaveBeenCalled();
});
