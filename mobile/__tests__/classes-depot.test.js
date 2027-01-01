// Rôle : dépôt d'un fichier et d'un lien dans une section (MOB-23, lot 1) : progression, Arrêter, refus du serveur.
import { cleRefusDepot, deposerFichier, deposerLien } from '../src/classes/depot';

jest.mock('../src/config', () => ({
  apiPlanner: () => 'https://ecole.test/api',
  configurationSure: () => true,
  origine: () => 'https://ecole.test',
}));
jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
  renouvelerJetons: jest.fn(),
  entetesAuthentifies: () => ({ Authorization: 'Bearer jeton', 'X-Client': 'mobile' }),
  ErreurApi: class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  },
}));
jest.mock('../src/justificatifs/lecture', () => ({
  lireFichierLocal: jest.fn(async () => new Blob(['%PDF'])),
}));

const { planner, renouvelerJetons } = require('../src/api/client');

class FauxXhr {
  constructor() {
    this.upload = { addEventListener: (nom, fn) => { this.progres = fn; } };
    this.status = 201;
    this.responseText = JSON.stringify({ id_support: 12, visible: true });
    FauxXhr.dernier = this;
  }
  open(methode, url) { this.methode = methode; this.url = url; }
  setRequestHeader(nom, valeur) { this.entetes = { ...this.entetes, [nom]: valeur }; }
  send() {
    this.progres?.({ loaded: 50 });
    this.onload?.();
  }
  abort() { this.onabort?.(); }
}
global.XMLHttpRequest = FauxXhr;

beforeEach(() => {
  planner.mockReset();
  renouvelerJetons.mockReset();
});

test('un fichier part vers la section, avec sa progression', async () => {
  const vus = [];
  planner.mockResolvedValueOnce({ id_support: 12, visible: true });
  const support = await deposerFichier({
    idSection: 3,
    uri: 'file://cours.pdf',
    nom: 'cours.pdf',
    type: 'application/pdf',
    octets: 4,
    publier: true,
    surProgression: (p) => vus.push(p),
  });
  expect(FauxXhr.dernier.url).toBe('https://ecole.test/api/sections-cours/3/fichiers');
  expect(vus.length).toBeGreaterThan(0);
  expect(support.id_support).toBe(12);
});

test('un lien se range dans la section choisie', async () => {
  planner.mockResolvedValueOnce({ id_support: 8, type: 'lien' });
  await deposerLien({ idSection: 3, titre: 'Cours', url: 'https://exemple.test/cours', publier: true });
  expect(planner).toHaveBeenCalledWith('/sections-cours/3/liens', { method: 'POST', body: { titre: 'Cours', url: 'https://exemple.test/cours' } });
});

test('un lien en brouillon masque le support après l’ajout', async () => {
  planner.mockResolvedValueOnce({ id_support: 12, visible: true });
  planner.mockResolvedValueOnce({ id_support: 12, visible: false });
  await deposerLien({ idSection: 3, titre: 'Cours', url: 'https://exemple.test/cours', publier: false });
  expect(planner).toHaveBeenCalledWith('/supports-cours/12', { method: 'PUT', body: { visible: false } });
});

test('Arrêter coupe l’envoi', async () => {
  const controle = new AbortController();
  FauxXhr.prototype.send = function send() {
    this.progres?.({ loaded: 10 });
    controle.abort();
    this.abort();
  };
  await expect(deposerFichier({
    idSection: 3, uri: 'file://cours.pdf', nom: 'cours.pdf', type: 'application/pdf', octets: 4, publier: true, signal: controle.signal,
  })).rejects.toMatchObject({ name: 'AbortError' });
  FauxXhr.prototype.send = function send() {
    this.progres?.({ loaded: 50 });
    this.onload?.();
  };
});

test('un refus du serveur se dit, sans le taire', () => {
  expect(cleRefusDepot({ statut: 413 })).toBe('app.classes.tropLourd');
  expect(cleRefusDepot({ statut: 503 })).toBe('app.classes.stockage');
});

test('un brouillon masque le support après le dépôt', async () => {
  planner.mockResolvedValueOnce({ id_support: 12, visible: true });
  planner.mockResolvedValueOnce({ id_support: 12, visible: false });
  await deposerFichier({
    idSection: 3, uri: 'file://cours.pdf', nom: 'cours.pdf', type: 'application/pdf', octets: 4, publier: false,
  });
  expect(planner).toHaveBeenCalledWith('/supports-cours/12', { method: 'PUT', body: { visible: false } });
});

test('si le masquage du brouillon échoue, le dépôt le dit et garde l’identifiant', async () => {
  planner.mockResolvedValueOnce({ id_support: 12, visible: true });
  planner.mockRejectedValueOnce(Object.assign(new Error('refus'), { statut: 403 }));
  await expect(deposerLien({
    idSection: 3, titre: 'Cours', url: 'https://exemple.test/cours', publier: false,
  })).rejects.toMatchObject({ name: 'BrouillonNonMasque', id_support: 12 });
});

test('un brouillon natif passe par la route de classe avec visible dans l’adresse et sans PUT', async () => {
  const envoyer = FauxXhr.prototype.send;
  FauxXhr.prototype.send = function send() {
    this.responseText = JSON.stringify({ id_support: 12, id_section: 8, visible: false });
    this.onload();
  };
  try {
    const support = await deposerFichier({
      idCours: 2, idGroupe: 10, uri: 'file://cours.pdf', nom: 'cours.pdf', octets: 4, publier: false,
    });
    expect(FauxXhr.dernier.url).toBe('https://ecole.test/api/classes/2/10/fichiers?visible=false');
    expect(support).toEqual({ id_support: 12, id_section: 8, visible: false });
    expect(planner).not.toHaveBeenCalled();
  } finally {
    FauxXhr.prototype.send = envoyer;
  }
});

test('le lien naît en brouillon sans PUT si le serveur prend en charge visible', async () => {
  planner.mockResolvedValueOnce({ id_support: 12, id_section: 3, visible: false });
  await deposerLien({ idSection: 3, titre: 'Cours', url: 'https://exemple.test/cours', publier: false });
  expect(planner).toHaveBeenCalledWith('/sections-cours/3/liens', {
    method: 'POST', body: { titre: 'Cours', url: 'https://exemple.test/cours', visible: false },
  });
  expect(planner).toHaveBeenCalledTimes(1);
});

test('le transport conserve le message et le code du refus', async () => {
  const envoyer = FauxXhr.prototype.send;
  FauxXhr.prototype.send = function send() {
    this.status = 429;
    this.responseText = JSON.stringify({ message: 'Attendez la fin du premier dépôt.', code: 'DEPOT_DEJA_EN_COURS' });
    this.onload();
  };
  try {
    await expect(deposerFichier({ idSection: 3, uri: 'file://cours.pdf', nom: 'cours.pdf', octets: 4 }))
      .rejects.toMatchObject({ statut: 429, messageServeur: 'Attendez la fin du premier dépôt.', code: 'DEPOT_DEJA_EN_COURS' });
  } finally {
    FauxXhr.prototype.send = envoyer;
  }
});

test('« Arrêter » coupe l’envoi d’un lien, qui devient « à vérifier », pas un simple manque de réseau', async () => {
  const controle = new AbortController();
  const lien = { idSection: 3, titre: 'Cours', url: 'https://exemple.test/cours', signal: controle.signal };
  planner.mockImplementationOnce(async (_, { signal }) => {
    expect(signal).toBe(controle.signal);
    controle.abort();
    throw Object.assign(new Error('Réseau indisponible'), { code: 'RESEAU', statut: 0 });
  });
  await expect(deposerLien(lien)).rejects.toMatchObject({ name: 'AbortError' });
  planner.mockClear();
  await expect(deposerLien(lien)).rejects.toMatchObject({ name: 'AbortError' });
  expect(planner).not.toHaveBeenCalled();
});
