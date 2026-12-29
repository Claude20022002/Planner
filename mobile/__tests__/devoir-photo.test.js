// Rôle : rendre un devoir en photo : les trois choix, la relecture avant l'envoi, l'appareil refusé, et le cache vidé dans chaque cas.
import { Linking } from 'react-native';
import { bouton, doublerEcrans, parEtiquette, texteEcrit } from '../aides-test/ecrans';

const parametres = { id: '7', type: 'fichier' };
const { act, monter } = doublerEcrans(jest, { parametres });
jest.mock('../../shared/fonctions.js', () => ({ ...jest.requireActual('../../shared/fonctions.js'), DEVOIRS_ACTIFS: true, DEVOIRS_FICHIER_ACTIFS: true }));

const mockDisque = new Map(); // adresse → { octets, taille }
jest.mock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  Paths: { cache: { uri: 'file:///cache' } },
  Directory: class {},
  File: class {
    constructor(uri) { this.uri = uri; }
    get exists() { return mockDisque.has(this.uri); }
    get size() { return mockDisque.get(this.uri)?.taille ?? 0; }
    delete() { mockDisque.delete(this.uri); }
    open() { return { readBytesSync: () => mockDisque.get(this.uri).octets.slice(0, 16), close() {} }; }
    async bytes() { return mockDisque.get(this.uri).octets; }
  },
}));
const mockAppareil = { requestCameraPermissionsAsync: jest.fn(), launchCameraAsync: jest.fn(), launchImageLibraryAsync: jest.fn() };
jest.mock('expo-image-picker', () => mockAppareil);
const mockDocument = jest.fn();
jest.mock('expo-document-picker', () => ({ getDocumentAsync: (...a) => mockDocument(...a) }));
const mockReduire = jest.fn();
jest.mock('expo-image-manipulator', () => ({ SaveFormat: { JPEG: 'jpeg' }, ImageManipulator: { manipulate: () => ({ resize() {}, renderAsync: async () => ({ saveAsync: mockReduire }) }) } }));
jest.mock('../src/config', () => ({ ...jest.requireActual('../src/config'), apiPlanner: () => 'https://ecole.exemple.org/api' }));
const mockPlanner = jest.fn();
jest.mock('../src/api/client', () => ({ planner: (...a) => mockPlanner(...a), entetesAuthentifies: () => ({}) }));
const mockEnvoi = jest.fn();
jest.mock('../src/api/envoiFichier', () => ({ __esModule: true, default: (...a) => mockEnvoi(...a) }));

const Ecran = require('../src/app/devoir/[id]').default;

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1]);
const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0, 0, 0, 0, 0, 0, 0, 0]);
const ORIGINAL = 'file:///cache/ImagePicker/original.heic';
const reduite = (n) => `file:///cache/ImageManipulator/${n}.jpg`;
const appuyer = (rendu, libelle) => act(async () => { await bouton(rendu, libelle).props.onPress(); });
const voitPhoto = (rendu) => parEtiquette(rendu, 'Photo de votre copie').length > 0;
const prise = async () => {
  mockDisque.set(ORIGINAL, { octets: JPEG, taille: 6_000_000 });
  return { canceled: false, assets: [{ uri: ORIGINAL, width: 3024 }] };
};
const choisirSur = async (libelle) => {
  const rendu = await monter(Ecran);
  await appuyer(rendu, 'Rendre ma copie');
  await appuyer(rendu, libelle);
  return rendu;
};

let numero;
let octetsReduits;
let tailleReduite;
beforeEach(() => {
  mockDisque.clear();
  jest.clearAllMocks();
  numero = 0;
  octetsReduits = JPEG;
  tailleReduite = 300_000;
  mockPlanner.mockResolvedValue({ devoir: { titre: 'Devoir fictif' }, enonce: null, copie: null, rendu: null });
  mockAppareil.requestCameraPermissionsAsync.mockResolvedValue({ granted: true });
  mockAppareil.launchCameraAsync.mockImplementation(prise);
  mockAppareil.launchImageLibraryAsync.mockImplementation(prise);
  mockReduire.mockImplementation(async () => {
    const uri = reduite(numero += 1);
    mockDisque.set(uri, { octets: octetsReduits, taille: tailleReduite });
    return { uri, width: 1600, height: 2133 };
  });
  mockEnvoi.mockResolvedValue({ ok: true, statut: 201 });
});

test('« Rendre ma copie » ouvre trois choix et dit la limite d’une photo ; « Annuler » revient', async () => {
  const rendu = await monter(Ecran);
  await appuyer(rendu, 'Rendre ma copie');
  for (const libelle of ['Prendre une photo', 'Choisir une photo', 'Choisir un fichier']) expect(bouton(rendu, libelle)).toBeTruthy();
  expect(texteEcrit(rendu)).toContain('Une seule photo par copie.');
  expect(bouton(rendu, 'Rendre ma copie')).toBeFalsy();
  await appuyer(rendu, 'Annuler');
  expect(bouton(rendu, 'Rendre ma copie')).toBeTruthy();
  expect(mockEnvoi).not.toHaveBeenCalled();
});

test.each(['Prendre une photo', 'Choisir une photo'])('%s : rien ne part avant « Envoyer », puis la photo réduite part et quitte le cache', async (libelle) => {
  const rendu = await choisirSur(libelle);
  expect(voitPhoto(rendu)).toBe(true);
  expect([...mockDisque.keys()]).toEqual([reduite(1)]);
  expect(mockEnvoi).not.toHaveBeenCalled();
  await appuyer(rendu, 'Envoyer');
  const envoi = mockEnvoi.mock.calls[0][0];
  expect(envoi.url).toBe('https://ecole.exemple.org/api/devoirs/7/copie?nom=copie.jpg');
  expect(envoi.entetes['Content-Type']).toBe('image/jpeg');
  expect(envoi.contenu).toEqual(JPEG);
  expect(texteEcrit(rendu)).toContain('Votre copie est arrivée.');
  expect(voitPhoto(rendu)).toBe(false);
  expect(mockDisque.size).toBe(0);
});

test('« Reprendre la photo » remplace l’ancienne ; y renoncer garde celle qu’on relisait', async () => {
  const rendu = await choisirSur('Prendre une photo');
  await appuyer(rendu, 'Reprendre la photo');
  expect([...mockDisque.keys()]).toEqual([reduite(2)]);
  mockAppareil.launchCameraAsync.mockResolvedValue({ canceled: true });
  await appuyer(rendu, 'Reprendre la photo');
  expect(voitPhoto(rendu)).toBe(true);
  expect([...mockDisque.keys()]).toEqual([reduite(2)]);
  expect(mockAppareil.launchImageLibraryAsync).not.toHaveBeenCalled();
});

test('photo abandonnée, ou écran fermé : elle quitte le cache', async () => {
  const rendu = await choisirSur('Choisir une photo');
  expect(bouton(rendu, 'Choisir une autre photo')).toBeTruthy();
  await appuyer(rendu, 'Annuler');
  expect(mockDisque.size).toBe(0);
  expect(bouton(rendu, 'Rendre ma copie')).toBeTruthy();
  const ferme = await choisirSur('Choisir une photo');
  expect(mockDisque.size).toBe(1);
  await act(async () => ferme.unmount());
  expect(mockDisque.size).toBe(0);
});

test('écran fermé pendant la préparation : la photo prête trop tard est effacée', async () => {
  let finir;
  mockReduire.mockImplementation(() => new Promise((resoudre) => { finir = () => { mockDisque.set(reduite(9), { octets: JPEG, taille: 9 }); resoudre({ uri: reduite(9) }); }; }));
  const rendu = await monter(Ecran);
  await appuyer(rendu, 'Rendre ma copie');
  await act(async () => { bouton(rendu, 'Prendre une photo').props.onPress(); });
  expect(texteEcrit(rendu)).toContain('Préparation de la copie…');
  await act(async () => rendu.unmount());
  await act(async () => finir());
  expect(mockDisque.size).toBe(0);
});

test('appareil refusé : la raison, les réglages, et les deux autres choix restent', async () => {
  const reglages = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  mockAppareil.requestCameraPermissionsAsync.mockResolvedValue({ granted: false });
  const rendu = await choisirSur('Prendre une photo');
  expect(texteEcrit(rendu)).toContain('Planner n’a pas accès à l’appareil photo.');
  expect(mockAppareil.launchCameraAsync).not.toHaveBeenCalled();
  await appuyer(rendu, 'Ouvrir les réglages');
  expect(reglages).toHaveBeenCalledTimes(1);
  await appuyer(rendu, 'Choisir une photo');
  expect(voitPhoto(rendu)).toBe(true);
  expect(texteEcrit(rendu)).not.toContain('Planner n’a pas accès');
  reglages.mockRestore();
});

test('la signature de la photo est contrôlée ; une photo trop lourde le dit ; le cache est vide', async () => {
  octetsReduits = PDF;
  const faux = await choisirSur('Choisir une photo');
  expect(voitPhoto(faux)).toBe(false);
  expect(texteEcrit(faux)).toContain('Choisissez un PDF, une image');
  expect(mockDisque.size).toBe(0);
  octetsReduits = JPEG;
  tailleReduite = 3_000_000;
  await appuyer(faux, 'Choisir une photo');
  expect(texteEcrit(faux)).toContain('Cette photo reste trop lourde.');
  expect(mockDisque.size).toBe(0);
});

test('envoi coupé : la même photo repart sans être reprise ; en choisir une autre efface la première', async () => {
  mockEnvoi.mockRejectedValue(new Error('réseau'));
  const rendu = await choisirSur('Prendre une photo');
  await appuyer(rendu, 'Envoyer');
  expect(texteEcrit(rendu)).toContain('Votre copie n’a pas été envoyée.');
  await appuyer(rendu, 'Renvoyer « copie.jpg »');
  expect(mockEnvoi).toHaveBeenCalledTimes(2);
  expect(mockAppareil.launchCameraAsync).toHaveBeenCalledTimes(1);
  await appuyer(rendu, 'Choisir un autre fichier');
  await appuyer(rendu, 'Choisir une photo');
  expect([...mockDisque.keys()]).toEqual([reduite(2)]);
  expect(bouton(rendu, 'Renvoyer « copie.jpg »')).toBeFalsy();
  mockEnvoi.mockResolvedValue({ ok: true, statut: 201 });
  await appuyer(rendu, 'Envoyer');
  expect(mockDisque.size).toBe(0);
});
