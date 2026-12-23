// Rôle : QUA-19, garde de session de la pile, fichier local du compte, types du lecteur, navigation de la WebView, purge à la déconnexion.
import fs from 'fs';
import path from 'path';
import React from 'react';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const mockAuth = { etat: 'deconnecte', utilisateur: null, role: 'etudiant' };
const mockOrigine = { valeur: 'https://ecole-a.exemple.org' };
const mockChemin = { valeur: '/apercu' };
const parametres = {};
const mockFichiers = new Map();

const { act, monter } = doublerEcrans(jest, { parametres });

jest.doMock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => parametres,
  usePathname: () => mockChemin.valeur,
  useFocusEffect: (effet) => jest.requireActual('react').useEffect(effet, [effet]),
  Redirect: ({ href }) => jest.requireActual('react').createElement(jest.requireActual('react-native').Text, null, `redir:${href}`),
}));
jest.doMock('../src/auth/AuthContext', () => ({
  useAuth: () => mockAuth,
}));
jest.doMock('../src/config', () => ({
  origine: () => mockOrigine.valeur,
  apiPlanner: () => `${mockOrigine.valeur || 'https://ecole-a.exemple.org'}/api`,
}));
jest.doMock('expo-file-system', () => {
  const joindre = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
  class Directory {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return [...mockFichiers.keys()].some((u) => u === this.uri || u.startsWith(`${this.uri}/`)); }
    create() {}
    delete() {
      for (const u of [...mockFichiers.keys()]) if (u === this.uri || u.startsWith(`${this.uri}/`)) mockFichiers.delete(u);
    }
  }
  class File {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return mockFichiers.has(this.uri); }
    get size() { return mockFichiers.get(this.uri)?.size ?? 0; }
    get parentDirectory() { return { uri: this.uri.replace(/\/[^/]+$/, '') }; }
    delete() { mockFichiers.delete(this.uri); }
    slice(debut, fin) {
      const octets = mockFichiers.get(this.uri)?.octets ?? new Uint8Array();
      const vue = octets.slice(debut ?? 0, fin ?? octets.length);
      return { arrayBuffer: async () => vue.buffer };
    }
    async base64() { return 'AAAA'; }
  }
  return { Directory, File, Paths: { document: { uri: 'file:///documents' }, cache: { uri: 'file:///cache' } } };
});
jest.doMock('../src/documents/fichiers', () => ({ ouvrirAvec: jest.fn(async () => {}), viderCopiesDocuments: jest.fn() }));
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'appui' }));
jest.doMock('../src/bibliotheque/lire', () => ({ poidsConnu: () => true }));
jest.doMock('../src/apercu/charge', () => ({
  copieAnnonce: jest.fn(() => null), dejaGardes: jest.fn(() => 0), dejaLa: jest.fn(() => null),
  decrireLien: jest.fn(() => new Promise(() => {})), lancerLien: jest.fn(), telechargerAnnonce: jest.fn(),
}));
jest.doMock('../src/evenement/fichiers', () => ({ copieFichierEvenement: jest.fn(() => null), telechargerFichierEvenement: jest.fn() }));
jest.doMock('../src/projets/fichiers', () => ({ copieFichierProjet: jest.fn(() => null), telechargerFichierProjet: jest.fn() }));
jest.doMock('../src/apercu/dossier', () => ({
  definirTitulaire: jest.fn(),
  restaurerTitulaire: jest.fn(async () => null),
  viderApercu: jest.fn(),
  titulaireCourant: () => (mockAuth.etat === 'connecte' ? String(mockAuth.utilisateur?.id_user ?? '') || null : null),
  empreinte: () => 'abcd1234',
  dossierApercu: () => ({ uri: 'file:///cache/apercu/abcd1234/7' }),
}));
jest.doMock('../src/seance/donnees', () => ({
  retrouverSeance: jest.fn(async () => null),
  classeDeLaSeance: () => null,
}));
jest.doMock('../src/cache', () => ({ lireCache: jest.fn(async () => null), ecrireCache: jest.fn(), viderCache: jest.fn() }));
jest.doMock('react-native-webview', () => {
  const { View } = jest.requireActual('react-native');
  return { WebView: (props) => jest.requireActual('react').createElement(View, { testID: 'webview', ...props }) };
});
jest.doMock('../src/theme', () => ({
  useTheme: () => ({ couleurs: { fond: '#fff', filet: '#ccc', lettre: '#000', surAccent: '#fff', accent: '#00f' } }),
  ThemeProvider: ({ children }) => children,
  CIBLE_TACTILE: 48,
}));
jest.doMock('../src/documents/pdfjs', () => ({ chargerPdfJs: jest.fn(async () => ({ bibliotheque: '', travailleur: '' })) }));

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
const poser = (uri, octets = PDF) => mockFichiers.set(uri, { size: octets.length, octets });
const racine = path.join(__dirname, '..', 'src', 'app');

beforeEach(() => {
  mockAuth.etat = 'deconnecte';
  mockAuth.utilisateur = null;
  mockOrigine.valeur = 'https://ecole-a.exemple.org';
  mockChemin.valeur = '/apercu';
  mockFichiers.clear();
  Object.keys(parametres).forEach((k) => delete parametres[k]);
});

test('1. lien profond sans session : /apercu et /seance/1 vont à la connexion', async () => {
  Object.assign(parametres, { source: 'local', uri: 'file:///documents/compte/cv-7.pdf', titre: 'CV', mime: 'application/pdf' });
  poser('file:///documents/compte/cv-7.pdf');
  const Apercu = require('../src/app/apercu').default;
  const renduApercu = await monter(Apercu);
  const texteApercu = texteEcrit(renduApercu);
  expect(texteApercu).toMatch(/redir:\/connexion/);
  expect(texteApercu).not.toMatch(/Document/);

  mockChemin.valeur = '/seance/1';
  Object.assign(parametres, { id: '1' });
  const { GardeSession } = require('../src/auth/garde');
  const Seance = require('../src/app/seance/[id]').default;
  const renduSeance = await monter(() => React.createElement(GardeSession, null, React.createElement(Seance)));
  const texteSeance = texteEcrit(renduSeance);
  expect(texteSeance).toMatch(/redir:\/connexion/);
  expect(texteSeance).not.toMatch(/Séance/);

  const pile = fs.readFileSync(path.join(racine, '_layout.jsx'), 'utf8');
  expect(pile).toMatch(/auth\/garde/);
});

test('2. source=local hors du dossier du compte : le fichier n’est pas lu', async () => {
  mockAuth.etat = 'connecte';
  mockAuth.utilisateur = { id_user: 7 };
  const hors = 'file:///documents/autre/secret.pdf';
  poser(hors);
  Object.assign(parametres, { source: 'local', uri: hors, titre: 'Secret', mime: 'application/pdf' });
  const Apercu = require('../src/app/apercu').default;
  const rendu = await monter(Apercu);
  expect(texteEcrit(rendu)).toMatch(/n’a pas pu être ouvert/);
  expect(bouton(rendu, 'Lire')).toBeUndefined();

  const traversal = 'file:///documents/compte/../autre/cv-7.pdf';
  poser(traversal);
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, { source: 'local', uri: traversal, titre: 'CV', mime: 'application/pdf' });
  const renduTraversal = await monter(Apercu);
  expect(texteEcrit(renduTraversal)).toMatch(/n’a pas pu être ouvert/);

  const cv = 'file:///documents/compte/cv-7.pdf';
  poser(cv);
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, { source: 'local', uri: cv, titre: 'CV', nom: 'CV', mime: 'application/pdf' });
  const renduCv = await monter(Apercu);
  expect(bouton(renduCv, 'Lire')).toBeTruthy();
});

test('3. type hors liste : le HTML du lecteur n’écrit que l’un des quatre types', async () => {
  const Lecteur = require('../src/documents/Lecteur').default;
  const fichier = { uri: 'file:///documents/compte/cv-7.pdf', base64: async () => 'AAAA', parentDirectory: { uri: 'file:///documents/compte' } };
  const rendu = await monter(Lecteur, { fichier, mime: 'text/html', lecture: 'image', surErreur: jest.fn() });
  await act(async () => {});
  const vue = rendu.root.findAll((n) => n.props?.testID === 'webview')[0];
  const html = vue?.props?.source?.html ?? '';
  expect(html).not.toMatch(/text\/html/);
  if (html) expect(html).toMatch(/data:image\/(png|jpeg|webp);base64,/);
});

test('4. navigation de la WebView : une adresse tierce est refusée', async () => {
  const Lecteur = require('../src/documents/Lecteur').default;
  const fichier = { uri: 'file:///cache/doc.pdf', base64: async () => 'AAAA', parentDirectory: { uri: 'file:///cache' } };
  const rendu = await monter(Lecteur, { fichier, mime: 'application/pdf', lecture: 'pdf', surErreur: jest.fn() });
  await act(async () => {});
  const vue = rendu.root.findAll((n) => n.props?.testID === 'webview')[0];
  expect(vue).toBeTruthy();
  expect(vue.props.originWhitelist).not.toEqual(['*']);
  expect(typeof vue.props.onShouldStartLoadWithRequest).toBe('function');
  expect(vue.props.onShouldStartLoadWithRequest({ url: 'https://exemple.test/page' })).toBe(false);
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'documents', 'Lecteur.jsx'), 'utf8');
  expect(source).not.toMatch(/originWhitelist=\{\['\*'\]\}/);
});

