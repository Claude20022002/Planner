// Rôle : copie d'un étudiant lue par l'enseignant dans l'écran où il la note : poids écrit avant, téléchargement dans le dossier isolé depuis un lien signé https, jamais par le navigateur ; Word dans une autre application ; coupure et fichier illisible. Données fictives.
import { Linking } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const DOSSIER = () => ({ uri: 'file:///cache/apercu/abcd1234/7' });
const { act, monter } = doublerEcrans(jest, {});
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34];
const ZIP = [0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0];
let mockOctets;
jest.doMock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  File: class {
    constructor(uri) { this.uri = uri; this.exists = false; }
    open() { return { readBytesSync: () => new Uint8Array(mockOctets), close() {} }; }
  },
  Paths: { document: { uri: 'file:///documents' }, cache: { uri: 'file:///cache' } },
}));
jest.doMock('../src/apercu/dossier', () => ({ titulaireCourant: () => '7', empreinte: () => 'abcd1234', dossierApercu: DOSSIER }));
jest.doMock('../src/documents/Lecteur', () => ({ __esModule: true, default: ({ lecture }) => `lecteur-${lecture}` }));
jest.doMock('../src/documents/fichiers', () => ({ ouvrirAvec: jest.fn(async () => {}), dejaTelecharge: jest.fn(() => null), telecharger: jest.fn() }));
jest.doMock('../src/enseignant/devoirs/api', () => ({ lienCopie: jest.fn() }));

const moteur = require('../src/documents/fichiers');
const { lienCopie } = require('../src/enseignant/devoirs/api');
const LireCopie = require('../src/enseignant/devoirs/LireCopie').default;
const { telechargerCopieEtudiant } = require('../src/enseignant/devoirs/fichiers');

const LOCAL = { uri: 'file:///cache/apercu/abcd1234/7/devoir-77-copie-11-1048576.pdf' };
const RENDU = { nom: 'copie.pdf', type_mime: 'application/pdf', taille: 1048576 };
const WORD = { ...RENDU, nom: 'copie.docx', type_mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const cours = (promesse) => ({ promesse, annuler: jest.fn(), interrompre: jest.fn() });

beforeEach(() => {
  mockOctets = PDF;
  moteur.telecharger.mockReset().mockImplementation(() => cours(Promise.resolve(LOCAL)));
  moteur.dejaTelecharge.mockReset().mockReturnValue(null);
  moteur.ouvrirAvec.mockClear();
  lienCopie.mockReset().mockResolvedValue({ url: 'https://stockage.exemple/copie.pdf?signature=fictive' });
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

const ouvrir = (rendu = RENDU) => monter(LireCopie, { idDevoir: 77, idUser: 11, rendu });
const appuyer = async (rendu, libelle) => {
  await act(async () => { await bouton(rendu, libelle).props.onPress(); });
  await act(async () => {});
};

test('le poids est écrit, rien ne part avant l’appui ; puis la copie va dans le dossier isolé et se lit sur place', async () => {
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('copie.pdf, 1,0 Mo');
  expect(moteur.telecharger).not.toHaveBeenCalled();
  await appuyer(rendu, 'Télécharger (1,0 Mo)');
  expect(moteur.telecharger).toHaveBeenCalledTimes(1);
  const [doc, obtenirUrl] = moteur.telecharger.mock.calls[0];
  expect(doc).toEqual({ id: 'devoir-77-copie-11', file_size: 1048576, mime_type: 'application/pdf', dossier: DOSSIER });
  await expect(obtenirUrl()).resolves.toBe('https://stockage.exemple/copie.pdf?signature=fictive');
  expect(lienCopie).toHaveBeenCalledWith(77, 11);
  expect(texteEcrit(rendu)).toContain('lecteur-pdf');
  expect(moteur.ouvrirAvec).not.toHaveBeenCalled();
  expect(Linking.openURL).not.toHaveBeenCalled();
});

test('un lien signé qui n’est pas en https est refusé', async () => {
  lienCopie.mockResolvedValue({ url: 'http://stockage.exemple/copie.pdf' });
  telechargerCopieEtudiant(77, 11, 1048576, 'application/pdf');
  await expect(moteur.telecharger.mock.calls[0][1]()).rejects.toThrow('lien');
});

test('une copie déjà gardée s’affiche aussitôt, sans téléchargement', async () => {
  moteur.dejaTelecharge.mockReturnValue(LOCAL);
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('lecteur-pdf');
  expect(bouton(rendu, 'Télécharger (1,0 Mo)')).toBeFalsy();
  expect(moteur.telecharger).not.toHaveBeenCalled();
});

test('Word : téléchargé, puis ouvert dans une autre application, et rouvert à la demande', async () => {
  mockOctets = ZIP;
  const rendu = await ouvrir(WORD);
  await appuyer(rendu, 'Télécharger et ouvrir (1,0 Mo)');
  expect(moteur.ouvrirAvec).toHaveBeenCalledWith(LOCAL, WORD.type_mime);
  expect(texteEcrit(rendu)).not.toContain('lecteur');
  await appuyer(rendu, 'Ouvrir avec…');
  expect(moteur.ouvrirAvec).toHaveBeenCalledTimes(2);
});

test('coupure : la phrase dit que le prochain essai reprend, et le bouton reste ; un fichier d’un autre type est refusé', async () => {
  moteur.telecharger.mockImplementationOnce(() => cours(Promise.reject(new Error('réseau'))));
  const rendu = await ouvrir();
  await appuyer(rendu, 'Télécharger (1,0 Mo)');
  expect(texteEcrit(rendu)).toContain('il reprend là où il s’est arrêté');
  mockOctets = [1, 2, 3, 4];
  await appuyer(rendu, 'Télécharger (1,0 Mo)');
  expect(texteEcrit(rendu)).toContain('Le document n’a pas pu être ouvert.');
  expect(texteEcrit(rendu)).not.toContain('lecteur');
});

test('« Annuler » arrête le téléchargement sans message ; fermer l’écran l’interrompt en gardant ce qui est arrivé', async () => {
  let rejeter;
  const enCours = cours(new Promise((_r, non) => { rejeter = non; }));
  enCours.annuler.mockImplementation(() => rejeter(new Error('annulé')));
  moteur.telecharger.mockReturnValue(enCours);
  const rendu = await ouvrir();
  await act(async () => { bouton(rendu, 'Télécharger (1,0 Mo)').props.onPress(); });
  await appuyer(rendu, 'Annuler');
  expect(enCours.annuler).toHaveBeenCalledTimes(1);
  expect(bouton(rendu, 'Télécharger (1,0 Mo)')).toBeTruthy();
  expect(texteEcrit(rendu)).not.toContain('interrompu');
  const second = cours(new Promise(() => {}));
  moteur.telecharger.mockReturnValue(second);
  await act(async () => { bouton(rendu, 'Télécharger (1,0 Mo)').props.onPress(); });
  await act(async () => rendu.unmount());
  expect(second.interrompre).toHaveBeenCalledTimes(1);
});
