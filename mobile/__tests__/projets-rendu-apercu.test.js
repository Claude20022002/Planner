// Rôle : livrable d'un étudiant ouvert par l'encadrant (MOB-23, lot 4, source « projet-rendu » accordée par la coordination) : jamais par le navigateur ; poids montré avant, téléchargement avec la session par le moteur de reprise dans le dossier isolé de l'aperçu, morceau et fiche effacés à la fin ; un lien seulement en https. Données fictives.
import { Linking } from 'react-native';
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

const routeur = {};
const parametres = {};
const DOSSIER = () => ({ uri: 'file:///cache/apercu/abcd1234/7' });
const effaces = [];
const { act, monter } = doublerEcrans(jest, { routeur, parametres });
jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'appui' }));
jest.doMock('../src/auth/AuthContext', () => ({ useAuth: () => ({ etat: 'connecte', utilisateur: { id_user: 7 } }) }));
jest.doMock('expo-file-system', () => ({
  FileMode: { ReadOnly: 'r' },
  File: class {
    constructor(...parties) {
      this.uri = parties.map((p) => p?.uri ?? p).join('/');
      this.exists = /\.(part|reprise\.json)$/.test(this.uri);
    }
    delete() { effaces.push(this.uri.split('/').pop()); }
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
const { lienOuvrable, routeApercuRendu, telechargerRendu } = require('../src/enseignant/projets/fichiers');

const RENDU = { id: 31, fichier: { nom: 'rapport.pdf', type_mime: 'application/pdf', taille: 1048576 } };
const DOC = { id: 'projet-5-jalon-2-rendu-31', file_size: 1048576, mime_type: 'application/pdf', dossier: DOSSIER };

beforeEach(() => {
  effaces.length = 0;
  moteur.telecharger.mockReset().mockReturnValue({ promesse: Promise.resolve({ uri: 'file:///cache/apercu/abcd1234/7/projet-5-jalon-2-rendu-31-1048576.pdf' }), annuler: jest.fn(), interrompre: jest.fn() });
  moteur.dejaTelecharge.mockReset().mockReturnValue(null);
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

const ouvrir = async () => {
  Object.keys(parametres).forEach((k) => delete parametres[k]);
  Object.assign(parametres, routeApercuRendu(5, 2, RENDU).params);
  return monter(Apercu);
};

test('la route de l’aperçu porte le projet, le jalon, le rendu, le nom et le poids', () => {
  expect(routeApercuRendu(5, 2, RENDU)).toEqual({
    pathname: '/apercu',
    params: { source: 'projet-rendu', id: '5', jalon: '2', rendu: '31', titre: 'rapport.pdf', nom: 'rapport.pdf', mime: 'application/pdf', taille: '1048576' },
  });
});

test('le poids est montré, rien ne part avant l’appui ; puis le rendu va dans le dossier de l’aperçu, avec la session, et s’y lit', async () => {
  const rendu = await ouvrir();
  expect(texteEcrit(rendu)).toContain('1,0 Mo');
  expect(moteur.telecharger).not.toHaveBeenCalled();
  const appui = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && /1,0 Mo/.test(String(n.props.accessibilityLabel ?? ''))).pop()
    ?? bouton(rendu, 'Télécharger (1,0 Mo)');
  await act(async () => appui.props.onPress());
  await act(async () => {});
  expect(moteur.telecharger).toHaveBeenCalledTimes(1);
  const [doc, obtenirUrl, , options] = moteur.telecharger.mock.calls[0];
  expect(doc).toEqual(DOC);
  await expect(obtenirUrl()).resolves.toBe('https://planner.exemple/api/projets-filiere/5/jalons/2/rendus/31/fichier');
  expect(options).toEqual({ entetes: client.entetesAuthentifies, siPlage: true, renouveler: client.renouvelerJetons });
  expect(texteEcrit(rendu)).toContain('lecteur');
  expect(Linking.openURL).not.toHaveBeenCalled();
  expect(effaces.sort()).toEqual(['projet-5-jalon-2-rendu-31.part', 'projet-5-jalon-2-rendu-31.reprise.json']);
});

test('un téléchargement en échec efface aussi le morceau et sa fiche', async () => {
  moteur.telecharger.mockReturnValue({ promesse: Promise.reject(new Error('statut 500')), annuler: jest.fn(), interrompre: jest.fn() });
  await expect(telechargerRendu(5, 2, 31, 1048576, 'application/pdf').promesse).rejects.toThrow('statut 500');
  expect(effaces.sort()).toEqual(['projet-5-jalon-2-rendu-31.part', 'projet-5-jalon-2-rendu-31.reprise.json']);
});

test('les noms effacés sont ceux qu’écrit le moteur (documents/fichiers.js), dans le dossier du document', () => {
  const moteurSource = require('fs').readFileSync(require('path').join(__dirname, '../src/documents/fichiers.js'), 'utf8');
  expect(moteurSource).toContain('const fichierMorceau = (doc) => new File(dossierDe(doc), `${doc.id}.part`);');
  expect(moteurSource).toContain('const fichierFiche = (doc) => new File(dossierDe(doc), `${doc.id}.reprise.json`);');
  expect(moteurSource).toContain("const dossierDe = (doc) => (typeof doc.dossier === 'function' ? doc.dossier() : dossierCache());");
});

test('un rendu déjà gardé s’ouvre sans téléchargement', async () => {
  moteur.dejaTelecharge.mockReturnValue({ uri: 'file:///cache/apercu/abcd1234/7/projet-5-jalon-2-rendu-31-1048576.pdf' });
  await ouvrir();
  expect(moteur.dejaTelecharge).toHaveBeenCalledWith(DOC);
  expect(moteur.telecharger).not.toHaveBeenCalled();
});

test('un rendu de type lien ne s’ouvre que pour une adresse https', () => {
  expect(lienOuvrable('https://depot.exemple/projet')).toBe(true);
  expect(lienOuvrable('http://depot.exemple/projet')).toBe(false);
  expect(lienOuvrable('javascript:alert(1)')).toBe(false);
  expect(lienOuvrable('https://')).toBe(false);
  expect(lienOuvrable(null)).toBe(false);
});
