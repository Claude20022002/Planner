// Rôle : rapport ou présentation d'un stagiaire ouvert par son référent dans l'aperçu commun (MOB-23, lot 3, source « stage-remise ») : poids montré avant, téléchargement avec la session dans le dossier isolé, copie gardée relue, jamais par le navigateur. Données fictives.
import { Linking } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const parametres = {};
const DOSSIER = () => ({ uri: 'file:///cache/apercu/abcd1234/7' });
const { act, monter } = doublerEcrans(jest, { parametres });
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'auto' }));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ etat: 'connecte', utilisateur: { id_user: 7 } }) }));
jest.doMock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  File: class {
    constructor(...parties) { this.uri = parties.map((p) => p?.uri ?? p).join('/'); this.exists = false; }
    open() { return { readBytesSync: () => new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]), close() {} }; }
  },
  Paths: { document: { uri: 'file:///documents' }, cache: { uri: 'file:///cache' } },
}));
jest.doMock('../src/config', () => ({ ...jest.requireActual('../src/config'), apiPlanner: () => 'https://planner.exemple/api' }));
jest.doMock('../src/apercu/dossier', () => ({ titulaireCourant: () => '7', empreinte: () => 'abcd1234', dossierApercu: DOSSIER }));
jest.doMock('../src/documents/Lecteur', () => ({ __esModule: true, default: () => 'lecteur' }));
jest.doMock('../src/documents/fichiers', () => ({ ouvrirAvec: jest.fn(async () => {}), dejaTelecharge: jest.fn(() => null), octetsGardes: jest.fn(() => 0), telecharger: jest.fn() }));

const moteur = require('../src/documents/fichiers');
const client = require('../src/api/client');
const Apercu = require('../src/app/apercu').default;
const { routeApercuRemise } = require('../src/enseignant/stages/fichiers');

const REMISE = { type: 'rapport', version: 3, fichier: { nom: 'rapport.pdf', type_mime: 'application/pdf', taille: 1048576 } };
const DOC = { id: 'stage-9-rapport-3', file_size: 1048576, mime_type: 'application/pdf', dossier: DOSSIER };
const COPIE = { uri: 'file:///cache/apercu/abcd1234/7/stage-9-rapport-3-1048576.pdf' };

beforeEach(() => {
  moteur.telecharger.mockReset().mockReturnValue({ promesse: Promise.resolve(COPIE), annuler: jest.fn(), interrompre: jest.fn() });
  moteur.dejaTelecharge.mockReset().mockReturnValue(null);
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

const ouvrir = async () => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, routeApercuRemise(9, REMISE).params);
  return monter(Apercu);
};

test('même en Wi-Fi, le poids est montré et rien ne part avant l’appui ; puis le rapport arrive avec la session et se lit dans l’application', async () => {
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('1,0 Mo');
  expect(moteur.telecharger).not.toHaveBeenCalled();
  await act(async () => bouton(rendu, 'Télécharger (1,0 Mo)').props.onPress());
  await act(async () => {});
  expect(moteur.telecharger).toHaveBeenCalledTimes(1);
  const [doc, obtenirUrl, , options] = moteur.telecharger.mock.calls[0];
  expect(doc).toEqual(DOC);
  await expect(obtenirUrl()).resolves.toBe('https://planner.exemple/api/conventions-stage/9/remises/rapport/fichier');
  expect(options).toEqual({ entetes: client.entetesAuthentifies, siPlage: true, renouveler: client.renouvelerJetons });
  expect(texteEcrit(rendu)).toContain('lecteur');
  expect(Linking.openURL).not.toHaveBeenCalled();
});

test('une copie déjà gardée s’ouvre sans téléchargement', async () => {
  moteur.dejaTelecharge.mockReturnValue(COPIE);
  const rendu = await ouvrir();
  expect(moteur.dejaTelecharge).toHaveBeenCalledWith(DOC);
  await act(async () => bouton(rendu, 'Lire').props.onPress());
  expect(texteEcrit(rendu)).toContain('lecteur');
  expect(moteur.telecharger).not.toHaveBeenCalled();
  expect(Linking.openURL).not.toHaveBeenCalled();
});
