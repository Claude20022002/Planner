// Rôle : pièce d'un projet dans l'écran Document (lot 13r) : téléchargement d'office sur Wi-Fi, bouton sur données mobiles, une seule tentative, copie déjà là, autres sources inchangées ; données fictives.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const mockReseau = { mode: 'auto' };
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => mockReseau.mode }));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ etat: 'connecte', utilisateur: { id_user: 7 } }) }));
jest.doMock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  File: class {
    constructor(uri) { this.uri = uri; this.exists = false; }
    open() { return { readBytesSync: () => new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]), close() {} }; }
  },
  Paths: { document: { uri: 'file:///documents' }, cache: { uri: 'file:///cache' } },
}));
jest.doMock('../src/apercu/dossier', () => ({ titulaireCourant: () => '7', empreinte: () => 'abcd1234', dossierApercu: () => ({ uri: 'file:///cache/apercu/abcd1234/7' }) }));
jest.doMock('../src/documents/Lecteur', () => ({ __esModule: true, default: () => 'lecteur' }));
jest.doMock('../src/documents/fichiers', () => ({ ouvrirAvec: jest.fn(async () => {}) }));
jest.doMock('../src/evenement/fichiers', () => ({ copieFichierEvenement: jest.fn(() => null), telechargerFichierEvenement: jest.fn() }));
jest.doMock('../src/bibliotheque/lire', () => ({ poidsConnu: () => true }));
jest.doMock('../src/apercu/charge', () => ({
  copieAnnonce: jest.fn(() => null),
  dejaGardes: jest.fn(() => 0),
  dejaLa: jest.fn(() => null),
  decrireLien: jest.fn(() => new Promise(() => {})),
  lancerLien: jest.fn(),
  telechargerAnnonce: jest.fn(),
}));
jest.doMock('../src/projets/fichiers', () => ({ copieFichierProjet: jest.fn(() => null), telechargerFichierProjet: jest.fn() }));

const fichiers = require('../src/projets/fichiers');
const charge = require('../src/apercu/charge');
const Apercu = require('../src/app/apercu').default;

const PDF = { source: 'projet', id: '9', rang: '1', titre: 'Consignes.pdf', mime: 'application/pdf', taille: '4190888' };
/** Un téléchargement que le test termine ou annule à la main */
const encours = () => {
  const suite = {};
  const promesse = new Promise((ok, ko) => { suite.ok = ok; suite.ko = ko; });
  fichiers.telechargerFichierProjet.mockReturnValueOnce({ promesse, annuler: () => suite.ko(new Error('annulé')), interrompre: jest.fn() });
  return suite;
};
const monterAvec = async (params) => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, params);
  return monter(Apercu);
};

beforeEach(() => {
  fichiers.telechargerFichierProjet.mockReset();
  fichiers.copieFichierProjet.mockReset().mockReturnValue(null);
  charge.telechargerAnnonce.mockReset();
  mockReseau.mode = 'auto';
});

test('Wi-Fi : le téléchargement part tout seul, une seule fois, puis la lecture s’ouvre', async () => {
  const suite = encours();
  const rendu = await monterAvec(PDF);
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledWith('9', '1', '4190888', 'application/pdf', expect.any(Function));
  expect(texteEcrit(rendu)).toContain('Annuler');
  await act(async () => suite.ok({ uri: 'file:///projet.pdf' }));
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  expect(texteEcrit(rendu)).toContain('lecteur');
});

test('données mobiles : rien ne part, le bouton est là, un appui lance le téléchargement', async () => {
  mockReseau.mode = 'appui';
  const suite = encours();
  const rendu = await monterAvec(PDF);
  expect(fichiers.telechargerFichierProjet).not.toHaveBeenCalled();
  expect(texteEcrit(rendu)).toContain('Télécharger (4,0 Mo)');
  await act(async () => bouton(rendu, 'Télécharger (4,0 Mo)').props.onPress());
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  await act(async () => suite.ok({ uri: 'file:///projet.pdf' }));
});

test('le réseau d’abord inconnu, puis Wi-Fi : le téléchargement part à ce moment', async () => {
  mockReseau.mode = null;
  const suite = encours();
  const rendu = await monterAvec(PDF);
  expect(fichiers.telechargerFichierProjet).not.toHaveBeenCalled();
  expect(texteEcrit(rendu)).toContain('Télécharger (4,0 Mo)');
  mockReseau.mode = 'auto';
  await act(async () => rendu.update(require('react').createElement(Apercu)));
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  await act(async () => suite.ok({ uri: 'file:///projet.pdf' }));
});

test('annulé : le bouton revient et rien ne repart tout seul', async () => {
  encours();
  const rendu = await monterAvec(PDF);
  await act(async () => bouton(rendu, 'Annuler').props.onPress());
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  expect(texteEcrit(rendu)).toContain('Télécharger (4,0 Mo)');
});

test('échec : le message et le bouton restent, sans nouveau départ', async () => {
  const suite = encours();
  const rendu = await monterAvec(PDF);
  await act(async () => suite.ko(new Error('réseau')));
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  expect(texteEcrit(rendu)).toContain('Télécharger (4,0 Mo)');
  expect(texteEcrit(rendu)).toMatch(/Téléchargement interrompu/);
  expect(texteEcrit(rendu)).not.toMatch(/n’a pas pu être ouvert/);
});

test('statut 404 : la phrase d’ouverture, pas une reprise', async () => {
  const suite = encours();
  const rendu = await monterAvec(PDF);
  await act(async () => suite.ko(new Error('statut 404')));
  expect(fichiers.telechargerFichierProjet).toHaveBeenCalledTimes(1);
  expect(texteEcrit(rendu)).toMatch(/n’a pas pu être ouvert/);
  expect(texteEcrit(rendu)).not.toMatch(/Téléchargement interrompu/);
});

test('statut 503 : le téléchargement est interrompu', async () => {
  const suite = encours();
  const rendu = await monterAvec(PDF);
  await act(async () => suite.ko(new Error('statut 503')));
  expect(texteEcrit(rendu)).toMatch(/Téléchargement interrompu/);
  expect(texteEcrit(rendu)).not.toMatch(/n’a pas pu être ouvert/);
});

test('copie déjà sur le téléphone : pas de téléchargement', async () => {
  fichiers.copieFichierProjet.mockReturnValue({ uri: 'file:///projet.pdf' });
  const rendu = await monterAvec(PDF);
  expect(fichiers.telechargerFichierProjet).not.toHaveBeenCalled();
  expect(texteEcrit(rendu)).toContain('Lire');
});

test('une autre source (annonce) avec le Wi-Fi : rien ne part tout seul', async () => {
  const rendu = await monterAvec({ source: 'annonce', id: '7', titre: 'Affiche.pdf', mime: 'application/pdf', taille: '1000' });
  expect(charge.telechargerAnnonce).not.toHaveBeenCalled();
  expect(fichiers.telechargerFichierProjet).not.toHaveBeenCalled();
  expect(texteEcrit(rendu)).toContain('Télécharger');
});
