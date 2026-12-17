// Rôle : fichiers d'un événement (lot 13g, puis avenant 6, lot 13i) : liste nettoyée, 404 = aucun fichier, détail montré, route de l'aperçu ; copie gardée dans le dossier du compte, téléchargement par le moteur de reprise (Range, If-Range, jeton renouvelé), affiche à l'appui sur données mobiles.
import { fetch as mockFetch } from 'expo/fetch';
import { __disque } from 'expo-file-system';
import { planner, renouvelerJetons } from '../src/api/client';
import { definirTitulaire, empreinte } from '../src/apercu/dossier';
import {
  adresseFichier,
  chargerFichiersEvenement,
  copieFichierEvenement,
  detailFichier,
  lireFichiers,
  obtenirAffiche,
  routeApercu,
  telechargerFichierEvenement,
} from '../src/evenement/fichiers';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/client', () => ({ planner: jest.fn(), renouvelerJetons: jest.fn(), entetesAuthentifies: () => ({ Authorization: `Bearer ${mockJeton.valeur}` }) }));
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

const AFFICHE = { rang: 0, nom: 'Affiche.png', type: 'image/png', taille: 24869 };
const PROGRAMME = { rang: 1, nom: 'Programme.pdf', type: 'application/pdf', taille: 878 };
const PLAN = { rang: 3, nom: 'Plan du campus.jpg', type: 'image/jpeg', taille: 2.5 * 1048576 };


test('la liste garde l’affiche et les pièces valides, triées par rang ; le reste est écarté', () => {
  expect(lireFichiers({ affiche: null, pieces_jointes: [] })).toEqual({ affiche: null, pieces: [] });
  expect(lireFichiers({ affiche: AFFICHE, pieces_jointes: [PLAN, PROGRAMME] })).toEqual({ affiche: AFFICHE, pieces: [PROGRAMME, PLAN] });
  // Une affiche qui n'est pas une image, ou pas au rang 0, n'est pas montrée en tête
  expect(lireFichiers({ affiche: { ...PROGRAMME, rang: 0 } }).affiche).toBeNull();
  expect(lireFichiers({ affiche: { ...AFFICHE, rang: 2 } }).affiche).toBeNull();
  // Champs manquants ou rang hors de 1 à 5
  const abimees = [{ rang: 2, nom: '', type: 'application/pdf', taille: 10 }, { rang: 4, nom: 'x.pdf', taille: 0 }, { ...PROGRAMME, rang: 6 }, { ...PROGRAMME, rang: '1' }, null];
  expect(lireFichiers({ affiche: AFFICHE, pieces_jointes: abimees }).pieces).toEqual([]);
  expect(lireFichiers(null)).toEqual({ affiche: null, pieces: [] });
  expect(lireFichiers({ pieces_jointes: 'rien' })).toEqual({ affiche: null, pieces: [] });
});

test('un 404 veut dire « aucun fichier » ; une autre erreur remonte', async () => {
  planner.mockResolvedValueOnce({ affiche: AFFICHE, pieces_jointes: [PROGRAMME] });
  await expect(chargerFichiersEvenement('18')).resolves.toEqual({ affiche: AFFICHE, pieces: [PROGRAMME] });
  expect(planner).toHaveBeenCalledWith('/evenements/18/fichiers');

  planner.mockRejectedValueOnce(Object.assign(new Error('absent'), { statut: 404 }));
  await expect(chargerFichiersEvenement('18')).resolves.toEqual({ affiche: null, pieces: [] });

  const panne = Object.assign(new Error('panne'), { statut: 500 });
  planner.mockRejectedValueOnce(panne);
  await expect(chargerFichiersEvenement('18')).rejects.toBe(panne);
});

test('chaque pièce montre son type et son poids, et ouvre l’aperçu commun', () => {
  expect(detailFichier(PROGRAMME)).toBe('PDF, 1 Ko');
  expect(detailFichier(PLAN)).toBe('JPG, 2,5 Mo');
  expect(adresseFichier('18', 0)).toBe('https://planner.exemple.org/api/evenements/18/fichiers/0');
  expect(routeApercu(18, PROGRAMME)).toEqual({
    pathname: '/apercu',
    params: { source: 'evenement', id: '18', rang: '1', titre: 'Programme.pdf', nom: 'Programme.pdf', mime: 'application/pdf', taille: '878' },
  });
});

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
  planner.mockReset();
  mockFetch.mockReset();
  renouvelerJetons.mockReset();
  mockJeton.valeur = 'jeton';
  definirTitulaire(42);
});

test('le fichier se télécharge avec la session, dans le dossier du compte ; la copie gardée change avec la taille', async () => {
  const octets = contenuDe(878);
  mockFetch.mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-877/878', etag: '"e1"' }));
  const copie = await telechargerFichierEvenement('18', '1', '878', 'application/pdf').promesse;
  const [adresse, { headers }] = mockFetch.mock.calls[0];
  expect(adresse).toBe('https://planner.exemple.org/api/evenements/18/fichiers/1');
  expect(headers).toEqual({ Authorization: 'Bearer jeton', Range: 'bytes=0-1048575' });
  expect(copie.uri).toBe(`${DOSSIER}/evenement-18-1-878.pdf`);
  // L'aperçu rouvre cette copie sans télécharger ; un fichier remplacé (autre taille) n'est pas pris pour elle
  expect(copieFichierEvenement('18', '1', '878', 'application/pdf')?.uri).toBe(copie.uri);
  expect(copieFichierEvenement('18', '1', '900', 'application/pdf')).toBeNull();
  expect([...__disque.keys()]).toEqual([copie.uri]);
});

test('une coupure garde le morceau ; la reprise envoie Range et If-Range à l’octet gardé', async () => {
  const octets = contenuDe(2000);
  mockFetch.mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-1999/2000', etag: '"e1"' }, 1024));
  await expect(telechargerFichierEvenement('18', '2', '2000', 'application/pdf').promesse).rejects.toThrow('réseau');
  expect(__disque.get(`${DOSSIER}/evenement-18-2.part`)).toHaveLength(1024);

  mockFetch.mockResolvedValueOnce(reponse(206, octets.slice(1024), { 'content-range': 'bytes 1024-1999/2000', etag: '"e1"' }));
  const copie = await telechargerFichierEvenement('18', '2', '2000', 'application/pdf').promesse;
  expect(mockFetch.mock.calls[1][1].headers).toEqual({ Authorization: 'Bearer jeton', Range: 'bytes=1024-1049599', 'If-Range': '"e1"' });
  expect(Buffer.compare(Buffer.from(__disque.get(copie.uri)), Buffer.from(octets))).toBe(0);
});

test('un 200 à la reprise (fichier remplacé) réécrit tout ; un 416 recommence du début', async () => {
  const octets = contenuDe(1500);
  mockFetch.mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-1499/1500', etag: '"e1"' }, 600));
  await expect(telechargerFichierEvenement('18', '3', '1500', 'application/pdf').promesse).rejects.toThrow();
  mockFetch.mockResolvedValueOnce(reponse(416, new Uint8Array(0), { 'content-range': 'bytes */1500' }));
  mockFetch.mockResolvedValueOnce(reponse(200, octets, { etag: '"e2"' }));
  const copie = await telechargerFichierEvenement('18', '3', '1500', 'application/pdf').promesse;
  expect(mockFetch.mock.calls[2][1].headers).toEqual({ Authorization: 'Bearer jeton' });
  expect(Buffer.compare(Buffer.from(__disque.get(copie.uri)), Buffer.from(octets))).toBe(0);
});

test('un 401 renouvelle le jeton une fois, puis la même demande repart avec le nouveau ; un second refus s’arrête', async () => {
  const octets = contenuDe(300);
  renouvelerJetons.mockImplementationOnce(async () => { mockJeton.valeur = 'neuf'; return true; });
  mockFetch.mockResolvedValueOnce(reponse(401)).mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-299/300', etag: '"e1"' }));
  await telechargerFichierEvenement('18', '4', '300', 'application/pdf').promesse;
  expect(renouvelerJetons).toHaveBeenCalledTimes(1);
  expect(mockFetch.mock.calls[1][1].headers.Authorization).toBe('Bearer neuf');

  renouvelerJetons.mockResolvedValueOnce(false);
  mockFetch.mockResolvedValueOnce(reponse(401));
  await expect(telechargerFichierEvenement('18', '5', '300', 'application/pdf').promesse).rejects.toThrow('401');
});

test('hors session, rien ne s’écrit ni ne se relit', async () => {
  definirTitulaire(null);
  expect(copieFichierEvenement('18', '1', '878', 'application/pdf')).toBeNull();
  await expect(telechargerFichierEvenement('18', '1', '878', 'application/pdf').promesse).rejects.toThrow('hors session');
  expect(mockFetch).not.toHaveBeenCalled();
});

test('l’affiche se télécharge une fois, puis se relit depuis sa copie ; sans autorisation, elle attend l’appui', async () => {
  const octets = contenuDe(24869);
  // Données mobiles : rien ne part, la copie absente donne « appui »
  await expect(obtenirAffiche('18', AFFICHE, false)).rejects.toThrow('appui');
  expect(mockFetch).not.toHaveBeenCalled();
  mockFetch.mockResolvedValueOnce(reponse(206, octets, { 'content-range': 'bytes 0-24868/24869', etag: '"a"' }));
  const premiere = await obtenirAffiche('18', AFFICHE);
  expect(premiere.uri).toBe(`${DOSSIER}/evenement-18-0-24869.png`);
  // Deuxième ouverture, même sur données mobiles : la copie gardée sert, sans nouvelle demande
  expect((await obtenirAffiche('18', AFFICHE, false)).uri).toBe(premiere.uri);
  expect(mockFetch).toHaveBeenCalledTimes(1);
});
