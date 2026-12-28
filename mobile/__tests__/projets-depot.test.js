// Rôle : dépôt d'un rendu de projet (MOB-21, lot A1) : premier envoi avec If-None-Match, remplacement avec If-Match, refus 403 et 413 montrés, réseau coupé puis relance, lien JSON ; données fictives.
import { bouton, doublerEcrans, texteEcrit } from '../aides-test/ecrans';

jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api', configurationSure: () => true }));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message || `Erreur ${statut}`);
      this.statut = statut;
      this.code = code;
    }
  }
  return {
    ErreurApi,
    entetesAuthentifies: () => ({ 'X-Client': 'mobile', Authorization: 'Bearer acces-1' }),
    planner: jest.fn(),
    renouvelerJetons: jest.fn(),
  };
});
jest.mock('expo-file-system', () => ({
  UploadType: { BINARY_CONTENT: 0 },
  File: class {
    constructor(uri) {
      this.uri = uri;
    }
    async upload(url, options = {}) {
      options.onProgress?.({ bytesSent: 512, totalBytes: 2048 });
      const reponse = await fetch(url, {
        method: options.httpMethod || 'PUT',
        headers: options.headers,
        body: this.uri,
        signal: options.signal,
      });
      return { status: reponse.status, body: await reponse.text(), headers: { ETag: reponse.headers.get('ETag') } };
    }
  },
}));
jest.mock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn() }));
jest.mock('../src/justificatifs/depot', () => ({
  ChoixRefuse: class ChoixRefuse extends Error {
    constructor(cle) {
      super(cle);
      this.cle = cle;
    }
  },
  choisirPhoto: jest.fn(),
  prendrePhoto: jest.fn(),
  effacerCopie: jest.fn(),
}));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }), { virtual: true });
const mockReseau = { type: 'WIFI', isConnected: true };
jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(async () => mockReseau),
  useNetworkState: () => mockReseau,
}));

const { planner, renouvelerJetons, ErreurApi } = require('../src/api/client');
const { lireFichierLocal } = require('../src/justificatifs/lecture');
const { effacerCopie } = require('../src/justificatifs/depot');
const DocumentPicker = require('expo-document-picker');
const {
  choisirDocument, cleErreur, deposerFichier, deposerLien, lireMonRendu,
} = require('../src/projets/depot');

const FICHIER = { uri: 'file:///cache/rendu.pdf', type: 'application/pdf', octets: 2048, nom: 'rapport.pdf' };
const BLOB = { size: 2048 };
const json = (status, corps, etag) => ({
  status,
  ok: status >= 200 && status < 300,
  headers: { get: (nom) => (String(nom).toLowerCase() === 'etag' ? etag ?? null : null) },
  text: async () => JSON.stringify(corps),
});
const puts = () => global.fetch.mock.calls.filter(([, options]) => options?.method === 'PUT');

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = jest.fn();
  lireFichierLocal.mockResolvedValue(BLOB);
  planner.mockResolvedValue({});
  renouvelerJetons.mockResolvedValue(true);
});

describe('envoi', () => {
  test('premier dépôt : If-None-Match *, nom encodé, corps brut', async () => {
    global.fetch.mockResolvedValueOnce(json(200, { version: 'v1', confirme_le: '2026-12-22T10:00:00.000Z' }, '"v1"'));
    const rendu = await deposerFichier(9, 3, FICHIER, { etag: null });
    expect(rendu.etag).toBe('"v1"');
    const [url, options] = puts()[0];
    expect(url).toBe('https://planner.test/api/projets-filiere/9/jalons/3/mon-rendu');
    expect(options.headers['If-None-Match']).toBe('*');
    expect(options.headers['If-Match']).toBeUndefined();
    expect(options.headers['Content-Type']).toBe('application/pdf');
    expect(options.headers['X-Nom-Fichier']).toBe(encodeURIComponent('rapport.pdf'));
    expect(options.body).toBeTruthy();
  });

  test('remplacement : If-Match avec l’ETag lu', async () => {
    global.fetch.mockResolvedValueOnce(json(200, { version: 'v2' }, '"v2"'));
    await deposerFichier(9, 3, FICHIER, { etag: '"v1"' });
    const [, options] = puts()[0];
    expect(options.headers['If-Match']).toBe('"v1"');
    expect(options.headers['If-None-Match']).toBeUndefined();
  });

  test('jalon lien : corps JSON { lien }, Content-Type application/json', async () => {
    global.fetch.mockResolvedValueOnce(json(200, { lien: 'https://exemple.test/rendu', version: 'v1' }, '"v1"'));
    await deposerLien(9, 4, 'https://exemple.test/rendu', { etag: null });
    const [, options] = puts()[0];
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(options.headers['If-None-Match']).toBe('*');
    expect(JSON.parse(options.body)).toEqual({ lien: 'https://exemple.test/rendu' });
    expect(options.headers['X-Nom-Fichier']).toBeUndefined();
  });

  test('lecture de l’ETag avec le rendu', async () => {
    global.fetch.mockResolvedValueOnce(json(200, { etat: 'rendu', peut_rendre: true, rendu: { version: 'v1', confirme_le: '2026-12-22T10:00:00.000Z' } }, '"v1"'));
    const lu = await lireMonRendu(9, 3);
    expect(lu.etag).toBe('"v1"');
    expect(lu.peut_rendre).toBe(true);
    expect(global.fetch.mock.calls[0][0]).toBe('https://planner.test/api/projets-filiere/9/jalons/3/mon-rendu');
  });

  test('refus 403 et 413 : l’erreur porte le statut, la phrase vient des textes', async () => {
    global.fetch.mockResolvedValueOnce(json(403, { message: 'interdit' }));
    await expect(deposerFichier(9, 3, FICHIER, { etag: null })).rejects.toMatchObject({ statut: 403 });
    expect(cleErreur({ statut: 403 })).toBe('interdit');
    expect(cleErreur({ statut: 413 })).toBe('tropLourd');
    expect(cleErreur({ statut: 412 })).toBe('version');
    expect(cleErreur({ statut: 415 })).toBe('typeRefuse');
    expect(cleErreur({ statut: 428 })).toBe('version');
    expect(cleErreur({ statut: 503 })).toBe('occupe');
    expect(cleErreur(new ErreurApi(0, 'Réseau indisponible', 'RESEAU'))).toBe('reseau');
  });

  test('premier 401 puis renouvellement en échec : un seul PUT', async () => {
    global.fetch.mockResolvedValueOnce(json(401, { message: 'expire' }));
    renouvelerJetons.mockResolvedValueOnce(false);
    await expect(deposerFichier(9, 3, FICHIER, { etag: null })).rejects.toMatchObject({ statut: 401 });
    expect(puts()).toHaveLength(1);
    expect(renouvelerJetons).toHaveBeenCalledTimes(1);
  });

  test('réseau coupé : erreur RESEAU, le fichier n’est pas renvoyé tout seul', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network request failed'));
    await expect(deposerFichier(9, 3, FICHIER, { etag: null })).rejects.toMatchObject({ statut: 0, code: 'RESEAU' });
    expect(puts()).toHaveLength(1);
  });
});

describe('choix du document', () => {
  test('un PDF de 20 Mio au plus est accepté, avec son nom', async () => {
    DocumentPicker.getDocumentAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///cache/Document/a.pdf', size: 2048, name: 'rapport.pdf', mimeType: 'application/pdf' }],
    });
    expect(await choisirDocument('fichier')).toEqual({
      uri: 'file:///cache/Document/a.pdf', type: 'application/pdf', octets: 2048, nom: 'rapport.pdf',
    });
  });
});

describe('écran', () => {
  const routeur = {};
  const { act, monter } = doublerEcrans(jest, { routeur, parametres: { id: '9' } });
  jest.doMock('../src/projets/api', () => ({ chargerProjet: jest.fn() }));
  jest.doMock('../src/projets/fichiers', () => ({
    copieFichierProjet: jest.fn(() => null),
    routeApercuProjet: jest.fn(),
  }));
  jest.doMock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'auto' }));

  const api = require('../src/projets/api');
  const Projet = require('../src/app/projet/[id]').default;
  const FICHE = {
    id: 9,
    titre: 'Capteur de température',
    rattachement: { type: 'cours', nom: 'Électronique numérique' },
    description: '',
    encadrant: null,
    jalons: [{ id: 3, titre: 'Rapport', date: '2099-03-16', consigne: '' }],
    pieces: [],
  };
  const TYPES = { jalons: [{ id_jalon: 3, type_livrable: 'fichier' }] };

  const getRendu = (corps, etag) => json(200, corps, etag);

  beforeEach(() => {
    api.chargerProjet.mockResolvedValue({ projet: FICHE, garde: null });
    planner.mockResolvedValue(TYPES);
    mockReseau.type = 'WIFI';
    mockReseau.isConnected = true;
    DocumentPicker.getDocumentAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///cache/Document/a.pdf', size: 2048, name: 'rapport.pdf', mimeType: 'application/pdf' }],
    });
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') return json(200, { version: 'v1', confirme_le: '2026-12-22T10:00:00.000Z', fichier: { nom: 'rapport.pdf', taille: 2048 } }, '"v1"');
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
  });

  const pret = async () => {
    const rendu = await monter(Projet);
    await act(async () => {});
    return rendu;
  };

  test('le bouton « Déposer mon rendu » paraît quand le serveur l’autorise', async () => {
    expect(texteEcrit(await pret())).toContain('Déposer mon rendu');
  });

  test('un rendu déjà déposé montre sa date et « Remplacer mon rendu »', async () => {
    global.fetch.mockImplementation(async () => getRendu({
      etat: 'rendu',
      peut_rendre: true,
      rendu: { version: 'v1', confirme_le: '2026-12-20T09:00:00.000Z', fichier: { nom: 'rapport.pdf', taille: 2048 } },
    }, '"v1"'));
    const texte = texteEcrit(await pret());
    expect(texte).toContain('Remplacer mon rendu');
    expect(texte).toMatch(/20/);
  });

  test('le poids est annoncé avant l’envoi', async () => {
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    expect(texteEcrit(rendu)).toMatch(/2\s*Ko/);
  });

  test('refus 403 montré, avec la phrase de l’application', async () => {
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') return json(403, { message: 'interdit' });
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    expect(texteEcrit(rendu)).toContain('Votre compte n’a pas le droit de déposer ce rendu.');
  });

  test('refus 413 montré, avec la phrase de l’application', async () => {
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') return json(413, { message: 'trop lourd' });
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    expect(texteEcrit(rendu)).toContain('Ce fichier est trop lourd : 20 Mio au plus.');
  });

  test('réseau coupé, puis relance : le même fichier repart', async () => {
    let putsFaits = 0;
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') {
        putsFaits += 1;
        if (putsFaits === 1) throw new Error('coupé');
        return json(200, { version: 'v1', confirme_le: '2026-12-22T10:00:00.000Z' }, '"v1"');
      }
      return getRendu({ etat: putsFaits ? 'rendu' : 'a_rendre', peut_rendre: true, rendu: putsFaits > 1 ? { confirme_le: '2026-12-22T10:00:00.000Z' } : null }, putsFaits > 1 ? '"v1"' : null);
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    expect(texteEcrit(rendu)).toContain('L’envoi a été coupé. Réessayez.');
    expect(texteEcrit(rendu)).not.toContain('Votre rendu est arrivé.');
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    expect(putsFaits).toBe(2);
  });

  test('rendu déposé : la confirmation, même si la relecture qui suit échoue', async () => {
    let depose = false;
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') {
        depose = true;
        return json(200, { version: 'v1', confirme_le: '2026-12-22T10:00:00.000Z' }, '"v1"');
      }
      if (depose) throw new Error('coupé');
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    expect(texteEcrit(rendu)).toContain('Votre rendu est arrivé.');
    expect(texteEcrit(rendu)).not.toContain('Réessayez');
  });

  test('arrivé, relecture lente : la confirmation, et plus rien à arrêter', async () => {
    let depose = false;
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') {
        depose = true;
        return json(200, { version: 'v1', confirme_le: '2026-12-22T10:00:00.000Z' }, '"v1"');
      }
      if (depose) return new Promise(() => {});
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    jest.useFakeTimers();
    await act(async () => { bouton(rendu, 'Déposer mon rendu').props.onPress(); });
    await act(async () => { jest.advanceTimersByTime(20_000); });
    expect(texteEcrit(rendu)).toContain('Votre rendu est arrivé.');
    expect(bouton(rendu, 'Arrêter')).toBeUndefined();
    jest.useRealTimers();
  });

  test('jalon lien : le champ envoie le JSON', async () => {
    planner.mockResolvedValue({ jalons: [{ id_jalon: 3, type_livrable: 'lien' }] });
    const rendu = await pret();
    const champ = rendu.root.findAll((n) => n.props.accessibilityLabel === 'Adresse HTTPS du rendu')[0];
    await act(async () => champ.props.onChangeText('https://exemple.test/rendu'));
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    const put = puts()[0];
    expect(put[1].headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(put[1].body)).toEqual({ lien: 'https://exemple.test/rendu' });
  });

  test('refus 503 : la saisie reste et le dépôt peut être relancé', async () => {
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') return json(503, { message: 'occupe' });
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    await act(async () => bouton(rendu, 'Déposer mon rendu').props.onPress());
    expect(texteEcrit(rendu)).toContain('Un autre dépôt est en cours. Réessayez dans quelques secondes.');
    expect(texteEcrit(rendu)).toMatch(/2\s*Ko/);
    expect(bouton(rendu, 'Déposer mon rendu')).toBeDefined();
  });

  test('arrêt après 10 s : la copie locale est effacée et rien n’a été déposé', async () => {
    global.fetch.mockImplementation(async (url, options) => {
      if (options?.method === 'PUT') {
        return new Promise((_, reject) => {
          const stop = () => {
            const erreur = new Error('aborted');
            erreur.name = 'AbortError';
            reject(erreur);
          };
          if (options.signal?.aborted) stop();
          else options.signal?.addEventListener('abort', stop);
        });
      }
      return getRendu({ etat: 'a_rendre', peut_rendre: true, rendu: null });
    });
    const rendu = await pret();
    await act(async () => bouton(rendu, 'Choisir un fichier').props.onPress());
    jest.useFakeTimers();
    await act(async () => { bouton(rendu, 'Déposer mon rendu').props.onPress(); });
    expect(bouton(rendu, 'Arrêter')).toBeUndefined();
    await act(async () => { jest.advanceTimersByTime(10_000); });
    expect(bouton(rendu, 'Arrêter')).toBeDefined();
    await act(async () => bouton(rendu, 'Arrêter').props.onPress());
    expect(effacerCopie).toHaveBeenCalled();
    expect(texteEcrit(rendu)).toContain('L’envoi a été arrêté. Rien n’a été déposé.');
    expect(texteEcrit(rendu)).not.toContain('Votre rendu est arrivé.');
    jest.useRealTimers();
  });

  test('hors réseau : le bouton est désactivé et la raison est écrite', async () => {
    mockReseau.type = 'NONE';
    mockReseau.isConnected = false;
    const rendu = await pret();
    expect(texteEcrit(rendu)).toContain('Vous êtes hors connexion. Le dépôt se fait en ligne.');
    const desactive = rendu.root.findAll((n) => n.props.accessibilityLabel === 'Déposer mon rendu' && (n.props.disabled || n.props.accessibilityState?.disabled));
    expect(desactive.length).toBeGreaterThan(0);
  });
});
