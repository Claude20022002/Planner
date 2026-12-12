// Rôle : régression du lot 5 de l'audit MOB-15 (RI-07) : rien n'est retiré ni effacé avant la confirmation, qui nomme l'élément ; un échec se lit sur la carte en cause.
import { Alert } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '12' };
const { act, monter } = doublerEcrans(jest, { parametres });

const mockDonnees = {
  chargerFilieres: jest.fn(async () => []),
  listerLiensEcole: jest.fn(async () => ({ data: [] })),
  listerMesDepots: jest.fn(async () => ({ data: [] })),
  listerDocumentsBibliotheque: jest.fn(async () => ({ data: [{ uid: 'a', titre: 'Cours de béton', mine: true, type: 'cours' }, { uid: 'b', titre: 'Annales', mine: true, type: 'td' }] })),
  retirerDocumentBibliotheque: jest.fn(),
  chargerIdeesProjet: jest.fn(async () => ({ idees: [{ id: 3, title: 'Pont en bois', mine: true }, { id: 4, title: 'Serre', mine: true }], suite: false })),
  retirerIdee: jest.fn(),
};
const mockDemandes = { lireDemande: jest.fn(async () => ({ etat: 'envoyee', modele: { titre: 'Attestation de scolarité' }, etapes: [] })), lireDocumentDelivre: jest.fn(), retirerDemande: jest.fn() };
const mockCarriere = {
  lireCv: jest.fn(async () => ({ uri: 'file:///cv.pdf', nom: 'cv-essai.pdf', ajouteLe: '2026-12-01T08:00:00Z' })),
  lireLinkedin: jest.fn(async () => 'https://www.linkedin.com/in/essai'),
  retirerCv: jest.fn(async () => {}), retirerLinkedin: jest.fn(async () => {}), ajouterCv: jest.fn(), enregistrerLinkedin: jest.fn(), ouvrirLinkedin: jest.fn(),
};
const mockPhoto = { lirePhoto: jest.fn(async () => 'file:///photo.jpg'), retirerPhoto: jest.fn(async () => {}), choisirPhoto: jest.fn(), initialesDe: () => 'EE' };
jest.doMock('../src/api/donnees', () => mockDonnees);
jest.doMock('../src/documents/demandesApi', () => mockDemandes);
jest.doMock('../src/documents/fichiers', () => ({ formatTaille: () => '1 Mo' }));
jest.doMock('../src/compte/carriere', () => mockCarriere);
jest.doMock('../src/compte/photo', () => mockPhoto);
jest.doMock('../src/espaces/ouvrir', () => ({ ouvrirAdresse: jest.fn() }));

const { textesCompte } = require('../src/compte/textes');

beforeEach(() => { jest.spyOn(Alert, 'alert').mockImplementation(() => {}); });
afterEach(() => { Alert.alert.mockRestore(); jest.clearAllMocks(); });

/** Touche le bouton, vérifie que rien n'est parti, rend la question posée */
const toucher = async (rendu, libelle, appel) => {
  await act(async () => { await bouton(rendu, libelle).props.onPress(); });
  expect(appel).not.toHaveBeenCalled();
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  const [titre, message, [annuler, confirmer]] = Alert.alert.mock.calls[0];
  expect(annuler).toEqual({ text: 'Annuler', style: 'cancel' });
  expect(message).toMatch(/\S/);
  return { titre, action: confirmer.text, accepter: () => act(async () => { await confirmer.onPress(); }) };
};

test('demande de document (G7-8)', async () => {
  mockDemandes.retirerDemande.mockResolvedValue({ etat: 'retiree', modele: { titre: 'Attestation de scolarité' }, etapes: [] });
  const rendu = await monter(require('../src/app/demandes/[id]').default);
  const question = await toucher(rendu, 'Retirer la demande', mockDemandes.retirerDemande);
  expect(question.titre).toBe('Retirer « Attestation de scolarité » ?');
  expect(question.action).toBe('Retirer la demande');
  await question.accepter();
  expect(mockDemandes.retirerDemande).toHaveBeenCalledWith('12');
});

test('dépôt de la Bibliothèque : l’échec se lit sur sa carte, pas « Bibliothèque indisponible » (G8-3)', async () => {
  const CarteDocument = require('../src/bibliotheque/CarteDocument').default;
  mockDonnees.retirerDocumentBibliotheque.mockRejectedValueOnce(new Error('refus')).mockResolvedValueOnce({});
  const rendu = await monter(require('../src/app/bibliotheque').default);
  const question = await toucher(rendu, 'Retirer', mockDonnees.retirerDocumentBibliotheque);
  expect(question.titre).toBe('Retirer « Cours de béton » ?');
  await question.accepter();
  expect(mockDonnees.retirerDocumentBibliotheque).toHaveBeenCalledWith('a');
  expect(rendu.root.findAllByType(CarteDocument).map((c) => c.props.echec)).toEqual([true, false]);
  expect(texteEcrit(rendu)).toContain('Le document n’a pas été retiré. Réessayez.');
  expect(texteEcrit(rendu)).toContain('Annales');
  // Le second essai aboutit : la carte part, l'erreur aussi
  await question.accepter();
  expect(texteEcrit(rendu)).not.toContain('Cours de béton');
  expect(texteEcrit(rendu)).not.toContain('Réessayez');
});

test('idée de projet : confirmée, échec sur la carte en cause (G8-9)', async () => {
  const CarteIdee = require('../src/bibliotheque/CarteIdee').default;
  mockDonnees.retirerIdee.mockRejectedValueOnce(new Error('refus'));
  const rendu = await monter(require('../src/app/idees/index').default);
  const question = await toucher(rendu, 'Retirer', mockDonnees.retirerIdee);
  expect(question.titre).toBe('Retirer « Pont en bois » ?');
  await question.accepter();
  expect(rendu.root.findAllByType(CarteIdee).map((c) => c.props.echec)).toEqual(['L’idée n’a pas été retirée. Réessayez.', '']);
});

describe('Compte : rien n’est effacé du téléphone avant la confirmation (G10-1)', () => {
  const textes = textesCompte('fr');

  test.each([[0, 'Retirer « cv-essai.pdf » ?', 'retirerCv'], [1, 'Retirer votre profil LinkedIn ?', 'retirerLinkedin']])('CV puis LinkedIn : bouton %i', async (rang, titre, appel) => {
    const rendu = await monter(require('../src/compte/GroupeCarriere').default, { idUser: 5, textes, langue: 'fr' });
    const boutons = rendu.root.findAll((n) => n.type?.name === 'Appui' && n.props.accessibilityLabel === 'Retirer');
    await act(async () => { await boutons[rang].props.onPress(); });
    expect(mockCarriere[appel]).not.toHaveBeenCalled();
    expect(Alert.alert.mock.calls[0][0]).toBe(titre);
    await act(async () => { await Alert.alert.mock.calls[0][2][1].onPress(); });
    expect(mockCarriere[appel]).toHaveBeenCalledWith(5);
  });

  test('photo', async () => {
    const rendu = await monter(require('../src/compte/PhotoProfil').default, { utilisateur: { id_user: 5, prenom: 'E', nom: 'E' }, textes });
    const question = await toucher(rendu, 'Retirer la photo', mockPhoto.retirerPhoto);
    expect(question.titre).toBe('Retirer votre photo ?');
    await question.accepter();
    expect(mockPhoto.retirerPhoto).toHaveBeenCalledWith(5);
  });
});

test('sortie d’une partie : le bouton rouge dit ce qu’il fait (G11-5)', () => {
  const i18n = require('../src/i18n').default;
  const source = require('fs').readFileSync(require('path').join(__dirname, '..', 'src', 'app', 'quiz.jsx'), 'utf8');
  expect(source).toMatch(/action: t\('app\.quiz\.quitterAction'\)/);
  expect(i18n.t('app.quiz.quitterAction', { lng: 'fr' })).toBe('Quitter la partie');
  expect(i18n.t('app.quiz.quitterAction', { lng: 'en' })).toBe('Leave the game');
});
