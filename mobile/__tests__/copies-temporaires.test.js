// Rôle : les copies laissées par les sélecteurs de fichiers et de photos partent après l'envoi, le remplacement, l'abandon et la déconnexion ; un envoi à refaire garde la sienne.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockDisque = new Set();
jest.mock('expo-file-system', () => {
  const joindre = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
  const sous = (racine) => [...mockDisque].filter((u) => u.startsWith(`${racine}/`));
  class Directory {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return sous(this.uri).length > 0; }
    create() {}
    delete() { sous(this.uri).forEach((u) => mockDisque.delete(u)); }
  }
  class File {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return mockDisque.has(this.uri); }
    get size() { return 8; }
    delete() { mockDisque.delete(this.uri); }
    async copy(vers) { mockDisque.add(vers.uri); }
    async bytes() { return new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]); }
  }
  return { Directory, File, Paths: { cache: { uri: 'file:///cache' }, document: { uri: 'file:///documents' } } };
});
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
const mockDocument = jest.fn();
jest.mock('expo-document-picker', () => ({ getDocumentAsync: (...a) => mockDocument(...a) }));
const mockGalerie = jest.fn();
jest.mock('expo-image-picker', () => ({ requestMediaLibraryPermissionsAsync: async () => ({ granted: true }), launchImageLibraryAsync: (...a) => mockGalerie(...a) }));
const mockReduire = jest.fn();
jest.mock('expo-image-manipulator', () => ({ SaveFormat: { JPEG: 'jpeg' }, ImageManipulator: { manipulate: () => ({ resize() {}, renderAsync: async () => ({ saveAsync: mockReduire }) }) } }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://ecole.exemple.org/api', origine: () => 'https://ecole.exemple.org', configurationSure: () => true }));
jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn(), ErreurApi: class extends Error {} }));
const mockEnvoi = jest.fn();
jest.mock('../src/api/envoiFichier', () => ({ __esModule: true, default: (...a) => mockEnvoi(...a) }));
const mockSignature = jest.fn(() => ({ ok: true }));
jest.mock('../src/apercu/signatures', () => ({ controlerEnvoi: (...a) => mockSignature(...a), TYPES_COPIE: [], TYPES_CV: [] }));
jest.mock('../src/apercu/octets', () => ({ premiersOctets: async () => new Uint8Array(8) }));
const mockJoindre = jest.fn();
jest.mock('../src/enseignant/devoirs/api', () => ({ joindreEnonce: (...a) => mockJoindre(...a) }));

const { creerGardeLotCopies, effacerCopie, useCopieTemporaire, viderSelecteurs } = require('../src/fichiers/copies');
const { choisirCopie } = require('../src/devoir/copie');
const useEnvoiCopie = require('../src/devoir/useEnvoiCopie').default;
const enonce = require('../src/enseignant/devoirs/useEnvoiEnonce');
const { ajouterCv } = require('../src/compte/carriere');
const photoCompte = require('../src/compte/photo');
const photoStage = require('../src/stage/photo');

global.IS_REACT_ACT_ENVIRONMENT = true;
const A = 'file:///cache/DocumentPicker/a.pdf';
const B = 'file:///cache/DocumentPicker/b.pdf';
const poser = (...uris) => uris.forEach((u) => mockDisque.add(u));
const la = (uri) => mockDisque.has(uri);
const choix = (uri) => ({ canceled: false, assets: [{ uri, name: 'fichier.pdf', mimeType: 'application/pdf', size: 8 }] });

/** Monte un hook ; `vue.rendu` est ce qu'il rend. */
const monterHook = async (hook, props) => {
  const vue = {};
  const Sonde = (p) => { vue.rendu = hook(p); return null; };
  let arbre;
  await act(async () => { arbre = create(<Sonde {...props} />); });
  vue.suite = (p) => act(async () => arbre.update(<Sonde {...p} />));
  vue.fermer = () => act(async () => arbre.unmount());
  return vue;
};

beforeEach(() => {
  mockDisque.clear();
  jest.clearAllMocks();
  mockSignature.mockReturnValue({ ok: true });
});

test('seul un fichier du cache de l’application s’efface', () => {
  poser(A, 'file:///photos/vacances.jpg');
  [A, 'file:///photos/vacances.jpg', null, undefined, 7].forEach(effacerCopie);
  expect([...mockDisque]).toEqual(['file:///photos/vacances.jpg']);
});

test('déconnexion : les trois dossiers des sélecteurs sont vidés, le reste du cache ne bouge pas', () => {
  poser(A, 'file:///cache/ImagePicker/b.jpg', 'file:///cache/ImageManipulator/c.jpg', 'file:///cache/autre/d.txt');
  viderSelecteurs();
  expect([...mockDisque]).toEqual(['file:///cache/autre/d.txt']);
});

test('fichier choisi par un écran : effacé s’il est remplacé, retiré, ou si l’écran se ferme', async () => {
  poser(A, B);
  const vue = await monterHook(({ uri }) => useCopieTemporaire(uri), { uri: A });
  expect(la(A)).toBe(true);
  await vue.suite({ uri: B });
  expect([la(A), la(B)]).toEqual([false, true]);
  await vue.suite({ uri: undefined });
  expect(la(B)).toBe(false);
  poser(A);
  await vue.suite({ uri: A });
  await vue.fermer();
  expect(la(A)).toBe(false);
});

describe('pendant un envoi', () => {
  const retenir = () => {
    const suite = {};
    const promesse = new Promise((resoudre, rejeter) => Object.assign(suite, { resoudre, rejeter }));
    return { ...suite, envoi: () => promesse };
  };

  test.each(['resoudre', 'rejeter'])('écran fermé : la copie reste jusqu’à la fin (%s), puis part', async (fin) => {
    poser(A);
    const vue = await monterHook(({ uri }) => useCopieTemporaire(uri), { uri: A });
    const retenu = retenir();
    const envoi = vue.rendu(retenu.envoi).catch(() => 'échec');
    await vue.fermer();
    expect(la(A)).toBe(true);
    retenu[fin]('fini');
    expect(await envoi).toBe(fin === 'resoudre' ? 'fini' : 'échec');
    expect(la(A)).toBe(false);
  });

  test('écran ouvert : un échec garde la copie ; un fichier remplacé pendant l’envoi part à la fin', async () => {
    poser(A, B);
    const vue = await monterHook(({ uri }) => useCopieTemporaire(uri), { uri: A });
    await vue.rendu(() => Promise.reject(new Error('réseau'))).catch(() => {});
    expect(la(A)).toBe(true);
    const retenu = retenir();
    const envoi = vue.rendu(retenu.envoi);
    await vue.suite({ uri: B });
    expect([la(A), la(B)]).toEqual([true, true]);
    retenu.resoudre();
    await envoi;
    expect([la(A), la(B)]).toEqual([false, true]);
  });
});

describe('copie d’un devoir', () => {
  const fichier = (uri) => ({ uri, nom: 'copie.pdf', mime: 'application/pdf' });

  test('un fichier refusé au choix est effacé', async () => {
    poser(A);
    mockDocument.mockResolvedValue(choix(A));
    mockSignature.mockReturnValue({ ok: false });
    expect(await choisirCopie()).toEqual({ ok: false, raison: 'signature' });
    expect(la(A)).toBe(false);
  });

  test('rendue : effacée ; non partie : gardée pour renvoyer, puis effacée quand une autre la remplace', async () => {
    poser(A, B);
    const vue = await monterHook(useEnvoiCopie);
    mockEnvoi.mockResolvedValueOnce({ ok: false, statut: 500 }).mockResolvedValueOnce({ ok: false, statut: 500 }).mockResolvedValueOnce({ ok: true, statut: 200 });
    await act(async () => { await vue.rendu.envoyer(7, fichier(A)); });
    expect(la(A)).toBe(true);
    await act(async () => { await vue.rendu.envoyer(7, fichier(A)); });
    expect(la(A)).toBe(true);
    await act(async () => { await vue.rendu.envoyer(7, fichier(B)); });
    expect([la(A), la(B)]).toEqual([false, false]);
  });

  test('écran quitté : la copie non partie est effacée ; celle qui part encore l’est à la fin', async () => {
    poser(A, B);
    const vue = await monterHook(useEnvoiCopie);
    mockEnvoi.mockResolvedValueOnce({ ok: false, statut: 500 });
    await act(async () => { await vue.rendu.envoyer(7, fichier(A)); });
    await vue.fermer();
    expect(la(A)).toBe(false);

    const seconde = await monterHook(useEnvoiCopie);
    let finir;
    mockEnvoi.mockReturnValueOnce(new Promise((suite) => { finir = suite; }));
    let envoi;
    await act(async () => { envoi = seconde.rendu.envoyer(7, fichier(B)); });
    await seconde.fermer();
    expect(la(B)).toBe(true);
    await act(async () => { finir({ ok: false, statut: 500 }); await envoi; });
    expect(la(B)).toBe(false);
  });
});

test('énoncé : effacé s’il est remplacé, envoyé, ou si l’écran se ferme ; un échec le garde', async () => {
  poser(A, B);
  const vue = await monterHook(enonce.default);
  mockDocument.mockResolvedValueOnce(choix(A)).mockResolvedValueOnce(choix(B));
  await vue.rendu.choisir();
  const second = await vue.rendu.choisir();
  expect([la(A), la(B)]).toEqual([false, true]);
  mockJoindre.mockRejectedValueOnce(new Error('réseau')).mockResolvedValueOnce({ nom: 'b.pdf' });
  await act(async () => { await vue.rendu.envoyer(7, second).catch(() => {}); });
  expect(la(B)).toBe(true);
  await act(async () => { await vue.rendu.envoyer(7, second); });
  expect(la(B)).toBe(false);
  poser(A);
  mockDocument.mockResolvedValueOnce(choix(A));
  await vue.rendu.choisir();
  await vue.fermer();
  expect(la(A)).toBe(false);
});

test('énoncé : deux écrans ouverts gardent chacun le leur', async () => {
  poser(A, B);
  const formulaire = await monterHook(enonce.default);
  const fiche = await monterHook(enonce.default);
  mockDocument.mockResolvedValueOnce(choix(A)).mockResolvedValueOnce(choix(B));
  await formulaire.rendu.choisir();
  await fiche.rendu.choisir();
  expect([la(A), la(B)]).toEqual([true, true]);
  await fiche.fermer();
  expect([la(A), la(B)]).toEqual([true, false]);
  await formulaire.fermer();
  expect(la(A)).toBe(false);
});

test('CV et photo du compte : la copie du sélecteur part, celle du compte reste', async () => {
  const image = 'file:///cache/ImagePicker/p.jpg';
  poser(A, image);
  mockDocument.mockResolvedValue(choix(A));
  mockGalerie.mockResolvedValue({ canceled: false, assets: [{ uri: image }] });
  expect((await ajouterCv(7)).ok).toBe(true);
  expect((await photoCompte.choisirPhoto(7)).ok).toBe(true);
  expect([...mockDisque].sort()).toEqual(['file:///documents/compte-photos/7.jpg', 'file:///documents/compte/cv-7.pdf']);

  poser(A);
  mockSignature.mockReturnValue({ ok: false });
  expect((await ajouterCv(7)).raison).toBe('pas-pdf');
  expect(la(A)).toBe(false);
});

test('photo d’un retour de stage : seule la version réduite reste', async () => {
  const image = 'file:///cache/ImagePicker/p.jpg';
  const reduite = 'file:///cache/ImageManipulator/r.jpg';
  poser(image);
  mockGalerie.mockResolvedValue({ canceled: false, assets: [{ uri: image, width: 4000 }] });
  mockReduire.mockImplementation(async () => { poser(reduite); return { uri: reduite, width: 1600, height: 900 }; });
  expect((await photoStage.choisirPhoto()).uri).toBe(reduite);
  expect([...mockDisque]).toEqual([reduite]);
});

describe('copies d’un lot de supports', () => {
  const retenirLecture = () => {
    let finir;
    const envoi = new Promise((suite) => { finir = suite; });
    return { envoi: () => envoi, finir };
  };

  test('retirer un fichier efface sa copie et fermer protège la lecture en cours', async () => {
    const arreter = jest.fn();
    const lot = creerGardeLotCopies(arreter);
    const lecture = retenirLecture();
    const c = 'file:///cache/DocumentPicker/c.pdf';
    poser(A, B, c);
    [A, B, c].forEach(lot.garder);
    const envoi = lot.pendant(A, lecture.envoi);
    lot.retirer(B);
    expect([la(A), la(B), la(c)]).toEqual([true, false, true]);
    lot.fermer();
    expect(arreter).toHaveBeenCalledTimes(1);
    expect([la(A), la(c)]).toEqual([true, false]);
    lecture.finir();
    await envoi;
    expect(la(A)).toBe(false);
  });

  test('déconnexion : purge les copies sans interrompre une lecture locale', async () => {
    const arreter = jest.fn();
    const lot = creerGardeLotCopies(arreter);
    const lecture = retenirLecture();
    poser(A, B);
    lot.garder(A);
    lot.garder(B);
    const envoi = lot.pendant(A, lecture.envoi);
    const purge = viderSelecteurs();
    expect(arreter).toHaveBeenCalledTimes(1);
    expect([la(A), la(B)]).toEqual([true, false]);
    lecture.finir();
    await Promise.all([envoi, purge]);
    expect(la(A)).toBe(false);
    poser(B);
    lot.garder(B);
    expect(la(B)).toBe(false);
  });
});
