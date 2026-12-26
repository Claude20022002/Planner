// Rôle : copie d'un étudiant ouverte par l'enseignant (MOB-16, lot 5b, relecture de la coordination) : jamais par le navigateur ; poids montré avant, téléchargement par le moteur de reprise dans le dossier isolé de l'aperçu, depuis le lien signé https, puis lecture dans l'application. Données fictives.
import { Linking } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const DOSSIER = () => ({ uri: 'file:///cache/apercu/abcd1234/7' });
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'appui' }));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ etat: 'connecte', utilisateur: { id_user: 7 } }) }));
jest.doMock('expo-file-system', () => ({
  File: class {
    constructor(uri) { this.uri = uri; this.exists = false; }
    slice() { return { arrayBuffer: async () => new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]).buffer }; }
  },
  Paths: { document: { uri: 'file:///documents' }, cache: { uri: 'file:///cache' } },
}));
jest.doMock('../src/apercu/dossier', () => ({ titulaireCourant: () => '7', empreinte: () => 'abcd1234', dossierApercu: DOSSIER }));
jest.doMock('../src/documents/Lecteur', () => ({ __esModule: true, default: () => 'lecteur' }));
jest.doMock('../src/documents/fichiers', () => ({ ouvrirAvec: jest.fn(async () => {}), dejaTelecharge: jest.fn(() => null), octetsGardes: jest.fn(() => 0), telecharger: jest.fn() }));
jest.doMock('../src/enseignant/devoirs/api', () => ({ lienCopie: jest.fn() }));

const moteur = require('../src/documents/fichiers');
const { lienCopie } = require('../src/enseignant/devoirs/api');
const Apercu = require('../src/app/apercu').default;
const { routeApercuCopie } = require('../src/enseignant/devoirs/fichiers');

const COPIE = { id_user: 11, nom: 'Martin', prenom: 'Alice', fichier: { nom: 'copie.pdf', type_mime: 'application/pdf', taille: 1048576 } };

beforeEach(() => {
  moteur.telecharger.mockReset().mockReturnValue({ promesse: Promise.resolve({ uri: 'file:///cache/apercu/abcd1234/7/devoir-77-copie-11-1048576.pdf' }), annuler: jest.fn(), interrompre: jest.fn() });
  moteur.dejaTelecharge.mockReset().mockReturnValue(null);
  lienCopie.mockReset().mockResolvedValue({ url: 'https://stockage.exemple/copie.pdf?signature=fictive' });
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

const ouvrir = async () => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, routeApercuCopie(77, COPIE).params);
  return monter(Apercu);
};

test('la route de l’aperçu porte le devoir, l’étudiant, le nom et le poids', () => {
  expect(routeApercuCopie(77, COPIE)).toEqual({
    pathname: '/apercu',
    params: { source: 'devoir-copie-etudiant', id: '77', etudiant: '11', titre: 'copie.pdf', nom: 'copie.pdf', mime: 'application/pdf', taille: '1048576' },
  });
});

test('le poids est montré, rien ne part avant l’appui ; puis la copie va dans le dossier de l’aperçu et s’y lit', async () => {
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('1,0 Mo');
  expect(moteur.telecharger).not.toHaveBeenCalled();
  const appui = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && /1,0 Mo/.test(String(n.props.accessibilityLabel ?? ''))).pop()
    ?? bouton(rendu, 'Télécharger (1,0 Mo)');
  await act(async () => appui.props.onPress());
  await act(async () => {});
  expect(moteur.telecharger).toHaveBeenCalledTimes(1);
  const [doc, obtenirUrl] = moteur.telecharger.mock.calls[0];
  expect(doc).toEqual({ id: 'devoir-77-copie-11', file_size: 1048576, mime_type: 'application/pdf', dossier: DOSSIER });
  await expect(obtenirUrl()).resolves.toBe('https://stockage.exemple/copie.pdf?signature=fictive');
  expect(lienCopie).toHaveBeenCalledWith('77', '11');
  expect(texteEcrit(rendu)).toContain('lecteur');
  expect(Linking.openURL).not.toHaveBeenCalled();
});

test('un lien signé qui n’est pas en https est refusé', async () => {
  lienCopie.mockResolvedValue({ url: 'http://stockage.exemple/copie.pdf' });
  const { telechargerCopieEtudiant } = require('../src/enseignant/devoirs/fichiers');
  telechargerCopieEtudiant(77, 11, 1048576, 'application/pdf');
  const [, obtenirUrl] = moteur.telecharger.mock.calls[0];
  await expect(obtenirUrl()).rejects.toThrow('lien');
});

test('une copie déjà gardée s’ouvre sans téléchargement', async () => {
  moteur.dejaTelecharge.mockReturnValue({ uri: 'file:///cache/apercu/abcd1234/7/devoir-77-copie-11-1048576.pdf' });
  await ouvrir();
  expect(moteur.dejaTelecharge).toHaveBeenCalledWith({ id: 'devoir-77-copie-11', file_size: 1048576, mime_type: 'application/pdf', dossier: DOSSIER });
  expect(moteur.telecharger).not.toHaveBeenCalled();
});
