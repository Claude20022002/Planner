/**
 * Régression de COU-05 N3 : reprise d'un téléchargement coupé. La décision pure (`reprise.js`), puis
 * `telecharger` sur un faux disque et un faux stockage qui répond aux plages (Range, 206, ETag, 403).
 */
import { fetch as mockFetch } from 'expo/fetch';
import { __disque } from 'expo-file-system';
import { decider, ficheReprise, repriseValide, TAILLE_MORCEAU } from '../src/documents/reprise';
import { dejaTelecharge, octetsGardes, telecharger } from '../src/documents/fichiers';
import { telechargerPdfDemande } from '../src/documents/demandesApi';

jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-network', () => ({}));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-intent-launcher', () => ({}));
jest.mock('../src/api/client', () => ({
  entetesAuthentifies: () => ({ Authorization: 'Bearer jeton-fictif' }),
  renouvelerJetons: jest.fn(),
}));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://ecole.test/api', configurationSure: () => true }));
jest.mock('../src/apercu/dossier', () => ({ dossierApercu: () => ({ uri: 'cache/apercu/fictive/12' }) }));
jest.mock('expo-file-system', () => {
  const disque = new Map();
  const ecritures = [];
  const taille = (v) => (typeof v === 'string' ? v.length : v.length);
  class Directory {
    constructor(parent, nom) { this.uri = `${parent}/${nom}`; }
    get exists() { return true; }
    create() {}
  }
  class File {
    constructor(dossier, nom) { this.uri = `${dossier.uri}/${nom}`; }
    get exists() { return disque.has(this.uri); }
    get size() { return this.exists ? taille(disque.get(this.uri)) : null; }
    textSync() { return String(disque.get(this.uri)); }
    delete() { disque.delete(this.uri); }
    write(contenu, { append = false } = {}) {
      if (typeof contenu === 'string') return disque.set(this.uri, contenu);
      ecritures.push(contenu.byteLength);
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
  return { File, Directory, Paths: { cache: 'cache' }, __disque: { disque, ecritures } };
});

const PART = 'cache/bibliotheque/d1.part';
const FICHE = 'cache/bibliotheque/d1.reprise.json';
const contenuDe = (n, graine = 1) => Uint8Array.from({ length: n }, (_, i) => (i * 7 + graine) % 251);

/** Faux stockage : plages, ETag, adresses expirées, coupure après un nombre d'octets livrés. */
const serveur = ({ contenu, etag = '"v1"', plages = true, total = null, debutFaux = false }) => {
  const s = { contenu, etag, plages, usageMax: null, couperApres: null, statut: null, requetes: [] };
  const corps = (octets, signal) => {
    let lu = 0;
    return {
      cancel: async () => {},
      getReader: () => ({
        releaseLock: () => {},
        read: async () => {
          if (signal?.aborted) throw new Error('abandon');
          if (lu >= octets.length) return { done: true };
          if (s.couperApres !== null && s.couperApres <= 0) {
            s.couperApres = null;
            throw new Error('réseau');
          }
          const n = Math.min(65536, octets.length - lu, s.couperApres ?? Infinity);
          if (s.couperApres !== null) s.couperApres -= n;
          lu += n;
          return { done: false, value: octets.slice(lu - n, lu) };
        },
      }),
    };
  };
  mockFetch.mockImplementation(async (url, { headers, signal }) => {
    const reponse = (statut, octets, entetes = {}) => {
      const h = { etag: s.etag, ...entetes };
      return { status: statut, headers: { get: (k) => h[k] ?? null }, body: corps(octets, signal) };
    };
    await new Promise((fin) => setTimeout(fin, 0)); // rend la main : une boucle sans fin tombe sur le délai
    const range = headers?.Range ?? null;
    s.requetes.push({ url, range });
    if (s.statut) return reponse(s.statut, new Uint8Array(0));
    if (s.usageMax !== null && s.requetes.filter((r) => r.url === url).length > s.usageMax) return reponse(403, new Uint8Array(0));
    const n = s.contenu.length;
    const m = range && /^bytes=(\d+)-(\d+)$/.exec(range);
    if (!m || !s.plages) return reponse(200, s.contenu);
    const debut = debutFaux ? 0 : Number(m[1]);
    if (debut >= n) return reponse(416, new Uint8Array(0));
    const fin = Math.min(Number(m[2]), n - 1);
    return reponse(206, s.contenu.slice(debut, fin + 1), { 'content-range': `bytes ${debut}-${fin}/${total ?? n}` });
  });
  return s;
};

const doc = (n) => ({ id: 'd1', file_size: n, mime_type: 'application/pdf' });
let adresses;
const obtenirUrl = jest.fn(async () => `https://stock/${(adresses += 1)}`);
const lisible = (d) => __disque.disque.get(`cache/bibliotheque/d1-${d.file_size}.pdf`);
const memes = (a, b) => Boolean(a) && Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;
const debutDe = (requete) => Number(/^bytes=(\d+)/.exec(requete.range)?.[1]);

beforeEach(() => {
  __disque.disque.clear();
  __disque.ecritures.length = 0;
  adresses = 0;
  obtenirUrl.mockClear();
  mockFetch.mockReset();
});

test('une demande reprend le PDF privé à l’octet gardé, avec la session et If-Range', async () => {
  const contenu = contenuDe(12345);
  const s = serveur({ contenu });
  s.couperApres = 8500;
  const demande = { id: 27, etat: 'prete', mode_delivrance: 'fichier', fichier: { taille: contenu.length }, modifie_le: '2099-03-15T10:00:00Z' };
  await expect(telechargerPdfDemande(demande).promesse).rejects.toThrow('réseau');
  const fichier = await telechargerPdfDemande(demande).promesse;
  expect(debutDe(s.requetes[1])).toBe(8500);
  expect(mockFetch.mock.calls[1][0]).toBe('https://ecole.test/api/demandes-documents/27/fichier');
  expect(mockFetch.mock.calls[1][1].headers).toMatchObject({ Authorization: 'Bearer jeton-fictif', 'If-Range': '"v1"' });
  expect(fichier.uri).toMatch(/^cache\/apercu\/fictive\/12\/demande-27-/);
  expect(memes(__disque.disque.get(fichier.uri), contenu)).toBe(true);
});

describe('décision pure', () => {
  const juger = (champs) => decider({ octetsGardes: 3, etagGarde: '"v"', tailleAnnoncee: 5, statut: 206, contentRange: 'bytes 3-4/5', etag: '"v"', ...champs });

  test('un 206 à l\'octet gardé, même ETag : la suite est ajoutée, le fichier fait 5 octets', () => {
    expect(juger({ tailleCorps: 2 })).toMatchObject({ action: 'ajouter', octets: 5, total: 5, terminer: true });
  });

  test('un 200 remplace le morceau par son corps, sans collage', () => {
    expect(juger({ statut: 200, tailleAnnoncee: null, contentRange: null, tailleCorps: 2 })).toMatchObject({ action: 'remplacer', octets: 2, terminer: true });
  });

  test('un 206 qui ne commence pas à l\'octet gardé fait recommencer', () => {
    expect(juger({ contentRange: 'bytes 0-1/5' }).action).toBe('recommencer');
    expect(juger({ contentRange: 'bytes 3-4/*' }).action).toBe('recommencer');
  });

  test('un ETag différent, ou manquant alors qu\'on en avait un, fait recommencer', () => {
    expect(juger({ etag: '"w"' }).action).toBe('recommencer');
    expect(juger({ etag: null }).action).toBe('recommencer');
    expect(juger({ etagGarde: null, etag: null, tailleCorps: 2 }).action).toBe('ajouter');
  });

  test('une taille qui contredit file_size est une erreur : 200 trop court, 206 au mauvais total', () => {
    expect(juger({ statut: 200, contentRange: null, tailleCorps: 2 }).action).toBe('erreur');
    expect(juger({ octetsGardes: 0, contentRange: 'bytes 0-4/9', tailleAnnoncee: 5 }).action).toBe('erreur');
  });

  test('403 redemande en gardant l\'octet, 416 recommence, 500 garde le morceau', () => {
    expect(juger({ statut: 403 })).toMatchObject({ action: 'redemander', octets: 3, etag: '"v"' });
    expect(juger({ statut: 416 }).action).toBe('recommencer');
    expect(juger({ statut: 500 })).toMatchObject({ action: 'echec', octets: 3 });
  });

  test('la fiche n\'a pas d\'adresse, et un morceau sans fiche ou d\'un autre document ne se reprend pas', () => {
    expect(Object.keys(ficheReprise({ octets: 3, etag: '"v"' }, 10)).sort()).toEqual(['etag', 'octets', 'taille']);
    expect(repriseValide({ octets: 3, etag: '"v"', taille: 10 }, 4, 10)).toEqual({ octets: 4, etag: '"v"' });
    expect(repriseValide(null, 4, 10)).toBeNull();
    expect(repriseValide({ octets: 3, etag: null, taille: 9 }, 4, 10)).toBeNull();
    expect(repriseValide({ octets: 5, etag: null, taille: 10 }, 4, 10)).toBeNull();
  });
});

describe('telecharger, sur un faux disque', () => {
  const N = 2.5 * TAILLE_MORCEAU;

  test('complet en morceaux d\'au plus 1 Mio, écrits au fil de l\'eau ; ni .part ni fiche à la fin', async () => {
    const s = serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    const fichier = await telecharger(d, obtenirUrl, () => {}).promesse;
    expect(memes(lisible(d), s.contenu)).toBe(true);
    expect(fichier.uri).toBe('cache/bibliotheque/d1-2621440.pdf');
    expect(s.requetes.map((r) => r.range)).toEqual(['bytes=0-1048575', 'bytes=1048576-2097151', 'bytes=2097152-3145727']);
    expect(Math.max(...__disque.ecritures)).toBeLessThanOrEqual(65536);
    expect(__disque.disque.has(PART) || __disque.disque.has(FICHE)).toBe(false);
    expect(obtenirUrl).toHaveBeenCalledTimes(1);
  });

  test('une coupure garde le .part, rien de lisible ; la reprise part de l\'octet gardé', async () => {
    const s = serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    s.couperApres = 1.5 * TAILLE_MORCEAU;
    await expect(telecharger(d, obtenirUrl).promesse).rejects.toThrow('réseau');
    expect(__disque.disque.get(PART).length).toBe(1.5 * TAILLE_MORCEAU);
    expect(dejaTelecharge(d)).toBeNull();
    expect(octetsGardes(d)).toBe(1.5 * TAILLE_MORCEAU);
    expect(__disque.disque.get(FICHE)).not.toMatch(/https/);
    s.requetes.length = 0;
    await telecharger(d, obtenirUrl).promesse;
    expect(debutDe(s.requetes[0])).toBe(1.5 * TAILLE_MORCEAU);
    expect(memes(lisible(d), s.contenu)).toBe(true);
  });

  test('un 403 au milieu redemande « ouvrir » et reprend à l\'octet gardé', async () => {
    const s = serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    s.usageMax = 1; // chaque adresse sert un morceau, puis expire
    await telecharger(d, obtenirUrl).promesse;
    expect(obtenirUrl).toHaveBeenCalledTimes(3);
    expect(s.requetes[1]).toEqual({ url: 'https://stock/1', range: 'bytes=1048576-2097151' });
    expect(s.requetes[2]).toEqual({ url: 'https://stock/2', range: 'bytes=1048576-2097151' });
    expect(memes(lisible(d), s.contenu)).toBe(true);
  });

  test('« Annuler » efface le .part et sa fiche ; l\'essai suivant repart de zéro', async () => {
    const s = serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    let tache;
    tache = telecharger(d, obtenirUrl, (p) => p > 0.5 && tache.annuler());
    await expect(tache.promesse).rejects.toThrow('annulé');
    expect(__disque.disque.has(PART) || __disque.disque.has(FICHE)).toBe(false);
    s.requetes.length = 0;
    await telecharger(d, obtenirUrl).promesse;
    expect(debutDe(s.requetes[0])).toBe(0);
  });

  test('« interrompre » (fiche fermée) garde le .part, comme une coupure', async () => {
    serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    let tache;
    tache = telecharger(d, obtenirUrl, (p) => p > 0.5 && tache.interrompre());
    await expect(tache.promesse).rejects.toThrow('annulé');
    expect(octetsGardes(d)).toBeGreaterThan(TAILLE_MORCEAU);
  });

  test('un autre ETag à la reprise efface le .part et réécrit le fichier entier, sans collage', async () => {
    const s = serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    s.couperApres = 1.5 * TAILLE_MORCEAU;
    await expect(telecharger(d, obtenirUrl).promesse).rejects.toThrow();
    s.contenu = contenuDe(N, 9);
    s.etag = '"v2"';
    s.requetes.length = 0;
    await telecharger(d, obtenirUrl).promesse;
    expect(s.requetes[1].range).toBeNull();
    expect(memes(lisible(d), s.contenu)).toBe(true);
  });

  test('un 206 qui ne commence pas à l\'octet gardé : recommencé sans Range, jamais collé', async () => {
    const s = serveur({ contenu: contenuDe(N), debutFaux: true });
    const d = doc(N);
    await telecharger(d, obtenirUrl).promesse;
    expect(s.requetes[2].range).toBeNull();
    expect(memes(lisible(d), s.contenu)).toBe(true);
  });

  test('un 200 au premier morceau : repli sur le fichier entier, lu en flux', async () => {
    const s = serveur({ contenu: contenuDe(N), plages: false });
    const d = doc(N);
    await telecharger(d, obtenirUrl).promesse;
    expect(s.requetes).toHaveLength(1);
    expect(Math.max(...__disque.ecritures)).toBeLessThanOrEqual(65536);
    expect(memes(lisible(d), s.contenu)).toBe(true);
  });

  test('un 206 dont le total contredit file_size : rien de lisible, rien de gardé', async () => {
    serveur({ contenu: contenuDe(N), total: N + 10 });
    const d = doc(N);
    await expect(telecharger(d, obtenirUrl).promesse).rejects.toThrow('taille');
    expect(dejaTelecharge(d)).toBeNull();
    expect(__disque.disque.has(PART)).toBe(false);
  });

  test('un 500 garde le .part ; une adresse toujours refusée s\'arrête après quelques essais', async () => {
    const s = serveur({ contenu: contenuDe(N) });
    const d = doc(N);
    s.couperApres = 100;
    await expect(telecharger(d, obtenirUrl).promesse).rejects.toThrow();
    s.statut = 500;
    await expect(telecharger(d, obtenirUrl).promesse).rejects.toThrow('statut 500');
    expect(octetsGardes(d)).toBe(100);
    s.statut = 403;
    await expect(telecharger(d, obtenirUrl).promesse).rejects.toThrow('relances');
    expect(octetsGardes(d)).toBe(100);
  });
});
