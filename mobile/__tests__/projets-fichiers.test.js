// Rôle : pièces d'un projet de filière (lot 13m) : adresse d'un rang, copie gardée dans le dossier isolé du compte, téléchargement par le moteur de reprise (Range, If-Range, jeton renouvelé), route de l'aperçu ; données fictives.
import { fetch as mockFetch } from 'expo/fetch';
import { __disque } from 'expo-file-system';
import { renouvelerJetons } from '../src/api/client';
import { definirTitulaire, empreinte } from '../src/apercu/dossier';
import { adresseFichierProjet, copieFichierProjet, routeApercuProjet, telechargerFichierProjet } from '../src/projets/fichiers';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ renouvelerJetons: jest.fn(), entetesAuthentifies: () => ({ Authorization: `Bearer ${mockJeton.valeur}` }) }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.exemple.org/api', origine: () => 'https://planner.exemple.org' }));
jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-network', () => ({}));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-intent-launcher', () => ({}));
jest.mock('expo-file-system', () => {
  const disque = new Map();
  class Directory {
    constructor(...parties) { this.uri = parties.map((p) => (typeof p === 'string' ? p : p.uri)).join('/'); }
    get exists() { return true; }
    create() {}
  }
  class File {
    constructor(dossier, nom) { this.uri = `${dossier.uri}/${nom}`; }
    get exists() { return disque.has(this.uri); }
    get size() { return this.exists ? disque.get(this.uri).length : null; }
    textSync() { return String(disque.get(this.uri)); }
    delete() { disque.delete(this.uri); }
    write(contenu, { append = false } = {}) {
      if (typeof contenu === 'string') return disque.set(this.uri, contenu);
      const avant = append && disque.has(this.uri) ? disque.get(this.uri) : new Uint8Array(0);
      const apres = new Uint8Array(avant.length + contenu.length);
      apres.set(avant, 0);
      apres.set(contenu, avant.length);
      return disque.set(this.uri, apres);
    }
    moveSync(destination) {
      disque.set(destination.uri, disque.get(this.uri));
      disque.delete(this.uri);
    }
  }
  return { File, Directory, Paths: { cache: 'cache' }, __disque: disque };
});

const mockJeton = { valeur: 'jeton' };
const CONSIGNES = { rang: 1, nom: 'Consignes.pdf', type: 'application/pdf', taille: 878 };
const DOSSIER = `cache/apercu/${empreinte('https://planner.exemple.org')}/42`;
const contenuDe = (n) => Uint8Array.from({ length: n }, (_, i) => (i * 7 + 3) % 251);

/** Une réponse lue en flux, comme `expo/fetch` ; `coupe` lève une erreur réseau après ce nombre d'octets. */
const reponse = (statut, octets = new Uint8Array(0), entetes = {}, coupe = null) => {
  let lu = 0;
  return {
    status: statut,
    headers: { get: (k) => entetes[k] ?? null },
    body: {
      cancel: async () => {},
      getReader: () => ({
        releaseLock: () => {},
        read: async () => {
          if (coupe !== null && lu >= coupe) throw new Error('réseau');
          if (lu >= octets.length) return { done: true };
          const n = Math.min(512, octets.length - lu, coupe === null ? Infinity : coupe - lu);
          lu += n;
          return { done: false, value: octets.slice(lu - n, lu) };
        },
      }),
    },
  };
};

beforeEach(() => {
  __disque.clear();
  mockFetch.mockReset();
  renouvelerJetons.mockReset();
  mockJeton.valeur = 'jeton';
  definirTitulaire(42);
});

test('l’adresse d’un rang et la route de l’aperçu, source projet', () => {
  expect(adresseFichierProjet('9', 1)).toBe('https://planner.exemple.org/api/projets-filiere/9/fichiers/1');
  expect(routeApercuProjet(9, CONSIGNES)).toEqual({
    pathname: '/apercu',
    params: { source: 'projet', id: '9', rang: '1', titre: 'Consignes.pdf', nom: 'Consignes.pdf', mime: 'application/pdf', taille: '878' },
  });
});

test('la pièce se télécharge avec la session, dans le dossier du compte ; la copie change avec la taille', async () => {
  const octets = contenuDe(878);
  mockFetch.mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-877/878', etag: '"p1"' }));
  const copie = await telechargerFichierProjet('9', '1', '878', 'application/pdf').promesse;
  const [adresse, { headers }] = mockFetch.mock.calls[0];
  expect(adresse).toBe('https://planner.exemple.org/api/projets-filiere/9/fichiers/1');
  expect(headers).toEqual({ Authorization: 'Bearer jeton', Range: 'bytes=0-1048575' });
  expect(copie.uri).toBe(`${DOSSIER}/projet-9-1-878.pdf`);
  expect(copieFichierProjet('9', '1', '878', 'application/pdf')?.uri).toBe(copie.uri);
  expect(copieFichierProjet('9', '1', '900', 'application/pdf')).toBeNull();
});

test('une coupure garde le morceau ; la reprise envoie Range et If-Range à l’octet gardé', async () => {
  const octets = contenuDe(2000);
  mockFetch.mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-1999/2000', etag: '"p1"' }, 1024));
  await expect(telechargerFichierProjet('9', '2', '2000', 'application/pdf').promesse).rejects.toThrow('réseau');
  expect(__disque.get(`${DOSSIER}/projet-9-2.part`)).toHaveLength(1024);

  mockFetch.mockResolvedValueOnce(reponse(206, octets.slice(1024), { 'content-range': 'bytes 1024-1999/2000', etag: '"p1"' }));
  const copie = await telechargerFichierProjet('9', '2', '2000', 'application/pdf').promesse;
  expect(mockFetch.mock.calls[1][1].headers).toEqual({ Authorization: 'Bearer jeton', Range: 'bytes=1024-1049599', 'If-Range': '"p1"' });
  expect(Buffer.compare(Buffer.from(__disque.get(copie.uri)), Buffer.from(octets))).toBe(0);
});

test('un 401 renouvelle le jeton une fois', async () => {
  renouvelerJetons.mockImplementationOnce(async () => { mockJeton.valeur = 'neuf'; return true; });
  mockFetch.mockResolvedValueOnce(reponse(401)).mockResolvedValueOnce(reponse(206, contenuDe(300), { 'content-range': 'bytes 0-299/300', etag: '"p1"' }));
  await telechargerFichierProjet('9', '3', '300', 'application/pdf').promesse;
  expect(renouvelerJetons).toHaveBeenCalledTimes(1);
  expect(mockFetch.mock.calls[1][1].headers.Authorization).toBe('Bearer neuf');
});

test('hors session, rien ne s’écrit ni ne se relit', async () => {
  definirTitulaire(null);
  expect(copieFichierProjet('9', '1', '878', 'application/pdf')).toBeNull();
  await expect(telechargerFichierProjet('9', '1', '878', 'application/pdf').promesse).rejects.toThrow('hors session');
  expect(mockFetch).not.toHaveBeenCalled();
});
