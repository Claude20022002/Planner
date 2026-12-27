// Rôle : envoi d'une copie jusqu'à la requête : octets suivis, arrêt, jeton expiré rejoué une fois, faux type refusé avant tout envoi.
jest.mock('expo-document-picker', () => ({}));
let mockOctets;
jest.mock('expo-file-system', () => ({ File: class { bytes() { return Promise.resolve(mockOctets); } } }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
const mockPlanner = jest.fn(async () => ({}));
jest.mock('../src/api/client', () => ({ entetesAuthentifies: () => ({ 'X-Client': 'mobile' }), planner: (...a) => mockPlanner(...a) }));
jest.mock('../src/apercu/octets', () => ({ premiersOctets: jest.fn() }));

const { envoyerCopie } = require('../src/devoir/copie');
const FICHIER = { uri: 'file:///fictif.pdf', nom: 'rapport fictif.pdf', mime: 'application/pdf' };
const initial = global.XMLHttpRequest;
let requetes;

/** `statuts` : une réponse par requête ; null laisse la requête en attente */
const serveur = (...statuts) => {
  requetes = [];
  global.XMLHttpRequest = jest.fn(function () {
    requetes.push(this);
    const statut = statuts[requetes.length - 1];
    Object.assign(this, {
      upload: { addEventListener: (_, rappel) => { this.signaler = rappel; } },
      open: jest.fn(),
      setRequestHeader: jest.fn(),
      abort: jest.fn(() => this.onabort()),
      send: jest.fn(() => {
        if (!statut) return;
        this.status = statut;
        this.onload();
      }),
    });
  });
};
const laisserPartir = async () => { for (let i = 0; i < 10; i += 1) await Promise.resolve(); };

beforeEach(() => {
  mockPlanner.mockClear();
  mockOctets = new Uint8Array(200);
  mockOctets.set([0x25, 0x50, 0x44, 0x46, 0x2d]);
});
afterAll(() => { global.XMLHttpRequest = initial; });

test('la copie part en entier, avec son nom et son type ; l’avancée suit les octets', async () => {
  serveur(null);
  const suivis = [];
  const envoi = envoyerCopie(7, FICHIER, { surProgression: (n) => suivis.push(n) });
  await laisserPartir();
  const [r] = requetes;
  expect(r.open).toHaveBeenCalledWith('PUT', 'https://planner.test/api/devoirs/7/copie?nom=rapport%20fictif.pdf');
  expect(r.setRequestHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
  expect(r.send.mock.calls[0][0]).toHaveLength(200);
  r.signaler({ loaded: 50 });
  r.signaler({ loaded: 200 });
  r.status = 200;
  r.onload();
  expect(await envoi).toEqual({ ok: true });
  expect(suivis).toEqual([0, 25, 100]);
});

test('arrêt : la requête est coupée et la raison le dit ; réseau coupé : échec', async () => {
  serveur(null, null);
  const controleur = new AbortController();
  const envoi = envoyerCopie(7, FICHIER, { signal: controleur.signal });
  await laisserPartir();
  controleur.abort();
  expect(await envoi).toEqual({ ok: false, raison: 'arrete' });
  expect(requetes[0].abort).toHaveBeenCalledTimes(1);

  const second = envoyerCopie(7, FICHIER);
  await laisserPartir();
  requetes[1].onerror();
  expect(await second).toEqual({ ok: false, raison: 'echec' });
});

test('jeton expiré : renouvelé par le client partagé, puis un seul nouvel envoi', async () => {
  serveur(401, 200);
  expect(await envoyerCopie(7, FICHIER)).toEqual({ ok: true });
  expect(mockPlanner).toHaveBeenCalledWith('/devoirs/7/fichier');
  serveur(401, 401);
  expect(await envoyerCopie(7, FICHIER)).toEqual({ ok: false, raison: 'echec' });
  expect(requetes).toHaveLength(2);
});

test('un faux PDF ne part pas', async () => {
  serveur();
  mockOctets = new Uint8Array([1, 2, 3, 4, 5]);
  expect(await envoyerCopie(7, FICHIER)).toEqual({ ok: false, raison: 'signature' });
  expect(requetes).toHaveLength(0);
});

test('dépôt fermé par la règle du devoir : la raison remonte, un autre refus reste un échec (COU-02)', async () => {
  for (const [texte, raison] of [['{"code":"DEPOT_FERME"}', 'ferme'], ['{"code":"CONFLIT"}', 'echec'], ['pas du JSON', 'echec']]) {
    serveur(null);
    const envoi = envoyerCopie(7, FICHIER);
    await laisserPartir();
    Object.assign(requetes[0], { status: 409, responseText: texte });
    requetes[0].onload();
    expect(await envoi).toEqual({ ok: false, raison });
  }
});
