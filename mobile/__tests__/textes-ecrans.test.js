// Rôle : les textes du lot 7 vus à l'écran : ce qui vient d'être envoyé se lit là où l'on revient, une salle inconnue se dit, un refus parle la langue de l'écran (audit MOB-15 : G2-10, G3-8, G8-11, G9-9, G9-16, G10-4, G11-3).
import { doublerEcrans, texteEcrit, parEtiquette } from '../aides-test/ecrans';

const mockApi = {
  partagerStage: jest.fn(async () => ({})),
  chargerIdeesProjet: jest.fn(async () => ({ idees: [], suite: false })),
  retirerIdee: jest.fn(),
  chargerConventions: jest.fn(async () => []),
  chargerPartiesQuiz: jest.fn(async () => []),
  rejoindreQuizStudio: jest.fn(),
  rejoindreSessionJeu: jest.fn(),
};
jest.mock('../src/api/donnees', () => mockApi);
const mockPlanner = jest.fn();
jest.mock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a) }));
jest.mock('../src/quiz/classQuiz', () => ({ sourceClassQuiz: { lire: async () => ({ actif: false }) } }));
jest.mock('../src/quiz/ouvrir', () => ({ ouvrirPartie: jest.fn() }));
jest.mock('../src/espaces/ouvrir', () => ({ ouvrirSurLeWeb: jest.fn() }));
jest.mock('expo-camera', () => ({ CameraView: 'Camera', useCameraPermissions: () => [{ granted: true }, jest.fn()] }));
const mockPhoto = { choisirPhoto: jest.fn(), initialesDe: () => 'AB', lirePhoto: jest.fn(async () => null), retirerPhoto: jest.fn() };
jest.mock('../src/compte/photo', () => mockPhoto);

const { act, monter } = doublerEcrans(jest, {});
const i18n = require('../src/i18n').default;
const simple = (rendu) => [].concat(texteEcrit(rendu)).join(' | ').replace(/\u00a0/g, ' ');

beforeEach(() => i18n.changeLanguage('fr'));

test('un envoi réussi se lit une seule fois, sur le seul écran où l’on revient', async () => {
  const { laisserMessage } = require('../src/ui/messageLaisse');
  laisserMessage('stage', i18n.t('app.stage.merci'));
  const confirmationStage = 'Votre retour est publié dans la Bibliothèque.';
  expect(simple(await monter(require('../src/app/idees/index').default))).not.toContain(confirmationStage);
  expect(simple(await monter(require('../src/app/stage/index').default))).toContain(confirmationStage);
  expect(simple(await monter(require('../src/app/stage/index').default))).not.toContain(confirmationStage);
  laisserMessage('idees', i18n.t('app.idee.merci'));
  expect(simple(await monter(require('../src/app/idees/index').default))).toContain('Votre idée apparaît dans la liste des idées de projet.');
});

test('une salle encore inconnue se dit, sans tiret ni point d’interrogation', async () => {
  const seance = { course: 'Cours fictif', courseCode: 'X1', courseType: 'CM', start: new Date('2026-12-09T09:00:00Z'), startLabel: '09:00', endLabel: '10:30', room: null, status: 'prevu', distanciel: false };
  const rendu = await monter(require('../src/board/Spotlight').default, { seance, phase: 'live', maintenant: new Date('2026-12-09T09:20:00Z'), supports: [], onPress: () => {} });
  const lu = simple(rendu);
  expect(lu).toContain('Salle à venir');
  expect(lu).toContain('De 9 h à 10 h 30');
  expect(lu).not.toMatch(/[–?]/);
  expect(parEtiquette(rendu, /de 9.h à 10.h.30, Salle à venir$/).length).toBeGreaterThan(0);
});

test.each([
  ['fr', 'Ce code a changé entre-temps.'],
  ['en', 'This code has changed.'],
])('scan refusé (%s) : la phrase est dans la langue de l’écran', async (langue, phrase) => {
  await act(async () => { i18n.changeLanguage(langue); });
  mockPlanner.mockRejectedValueOnce(Object.assign(new Error('Code expiré : scannez le QR affiché maintenant'), { statut: 410 }));
  const rendu = await monter(require('../src/app/scanner').default);
  await act(async () => rendu.root.findByType('Camera').props.onBarcodeScanned({ data: 'fictif' }));
  expect(simple(rendu)).toContain(phrase);
  expect(simple(rendu)).not.toContain('Code expiré');
});

test('scan réussi : la période se lit en mots', async () => {
  mockPlanner.mockResolvedValueOnce({ deja: false, seance: { cours: 'Cours fictif', heure_debut: '08:30', heure_fin: '10:00', salle: 'B12' } });
  const rendu = await monter(require('../src/app/scanner').default);
  await act(async () => rendu.root.findByType('Camera').props.onBarcodeScanned({ data: 'fictif' }));
  expect(simple(rendu)).toContain('Votre présence est enregistrée.');
  expect(simple(rendu)).toContain('De 8 h 30 à 10 h');
});

test('Mon stage, vide : on parle de stage, et on dit quoi faire', async () => {
  const lu = simple(await monter(require('../src/app/stage/moi/index').default));
  expect(lu).toContain('Aucun stage déclaré.');
  expect(lu).not.toContain('Aucune convention');
});

test('photo du compte : un bouton écrit, « Ajouter » puis « Changer »', async () => {
  const { textesCompte } = require('../src/compte/textes');
  const Photo = require('../src/compte/PhotoProfil').default;
  const props = { utilisateur: { id_user: 1, prenom: 'Alix', nom: 'Bernard' }, textes: textesCompte('fr') };
  const sans = simple(await monter(Photo, props));
  expect(sans).toContain('Ajouter une photo');
  expect(sans).not.toContain('Retirer');
  mockPhoto.lirePhoto.mockResolvedValueOnce('file:///fictif.jpg');
  const avec = simple(await monter(Photo, props));
  expect(avec).toContain('Changer la photo');
  expect(avec).toContain('Retirer');
});
