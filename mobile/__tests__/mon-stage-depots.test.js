// Rôle : dépôt du rapport et de la présentation d'un stage jusqu'à la requête (STA-05, lot D1) : format, version annoncée, jeton renouvelé, et la fiche relue quand la réponse manque. Données fictives.
let mockOctets;
const mockEffacer = jest.fn();
const mockReseau = { etat: { isConnected: true } };
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-network', () => ({ getNetworkStateAsync: jest.fn(async () => mockReseau.etat) }));
jest.mock('expo-file-system', () => ({ File: class { bytes() { return Promise.resolve(mockOctets); } } }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
jest.mock('../src/api/client', () => ({ entetesAuthentifies: () => ({ 'X-Client': 'mobile' }), planner: jest.fn(), renouvelerJetons: jest.fn(async () => true) }));
jest.mock('../src/apercu/octets', () => ({ premiersOctets: jest.fn(async () => mockOctets.subarray(0, 16)) }));
jest.mock('../src/justificatifs/depot', () => ({ effacerCopie: (...a) => mockEffacer(...a) }));

const { getDocumentAsync } = require('expo-document-picker');
const { planner, renouvelerJetons } = require('../src/api/client');
const { choisirRemise, deposerRemise, TAILLE_MAX_OCTETS } = require('../src/stage/depots');

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d];
const ZIP = [0x50, 0x4b, 0x03, 0x04];
const POIDS = 200;
const octets = (debut) => { const o = new Uint8Array(POIDS); o.set(debut); return o; };
const RAPPORT = { uri: 'file:///rapport.pdf', nom: 'rapport été.pdf', taille: POIDS };
const attendue = { type: 'rapport', version: 0, canal: null, fichier: null };
const initial = global.XMLHttpRequest;
let requetes;

/** Une réponse par requête : `[statut, code]`, ou « coupure ». */
const serveur = (...reponses) => {
  requetes = [];
  global.XMLHttpRequest = jest.fn(function () {
    requetes.push(this);
    const reponse = reponses[requetes.length - 1];
    this.entetes = {};
    Object.assign(this, {
      upload: { addEventListener: () => {} },
      open: jest.fn(),
      setRequestHeader: (nom, valeur) => { this.entetes[nom] = valeur; },
      abort: () => this.onabort(),
      send: jest.fn(() => {
        if (reponse === 'coupure') return this.onerror();
        if (!reponse) return undefined;
        [this.status] = reponse;
        this.responseText = JSON.stringify({ code: reponse[1] });
        return this.onload();
      }),
    });
  });
};
const fiche = (rapport) => ({ statut: 'signee', contenus_conserves: true, capacites: { deposer: true }, remises: [{ type: 'rapport', etat: 'a_rendre', version: 0, canal: null, fichier: null, ...rapport }] });
const arrivee = (version, taille = POIDS) => fiche({ version, canal: 'numerique', confirme_le: '2026-12-28T10:00:00Z', fichier: { nom: 'rapport.pdf', type_mime: 'application/pdf', taille } });

beforeEach(() => {
  mockOctets = octets(PDF);
  mockReseau.etat = { isConnected: true };
  mockEffacer.mockClear();
  renouvelerJetons.mockClear();
  planner.mockReset().mockResolvedValue(fiche());
});
afterAll(() => { global.XMLHttpRequest = initial; });

describe('le choix', () => {
  const choisi = (plus) => getDocumentAsync.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///x', name: 'rapport.pdf', size: POIDS, ...plus }] });

  test('un PDF pour le rapport, un .pptx pour la présentation', async () => {
    choisi();
    expect(await choisirRemise('rapport')).toEqual({ ok: true, uri: 'file:///x', nom: 'rapport.pdf', taille: POIDS });
    mockOctets = octets(ZIP);
    choisi({ name: 'Exposé.PPTX' });
    expect((await choisirRemise('presentation')).ok).toBe(true);
  });

  test.each([
    ['un faux PDF', 'rapport', {}, ZIP, 'format'],
    ['un document Word pour la présentation', 'presentation', { name: 'texte.docx' }, ZIP, 'format'],
    ['un PDF pour la présentation', 'presentation', {}, PDF, 'format'],
    ['plus de 20 Mo', 'rapport', { size: TAILLE_MAX_OCTETS + 1 }, PDF, 'tropLourd'],
  ])('%s est refusé avant tout envoi, et sa copie quitte le cache', async (_nom, type, plus, debut, raison) => {
    mockOctets = octets(debut);
    choisi(plus);
    expect(await choisirRemise(type)).toEqual({ ok: false, raison });
    expect(mockEffacer).toHaveBeenCalledWith('file:///x');
  });

  test('renoncer ne dit rien', async () => {
    getDocumentAsync.mockResolvedValue({ canceled: true, assets: null });
    expect(await choisirRemise('rapport')).toEqual({ ok: false, raison: 'annule' });
  });
});

describe('l’envoi', () => {
  test('premier dépôt, puis remplacement : la version lue part avec le fichier', async () => {
    planner.mockResolvedValue(arrivee(1));
    serveur([200], [200]);
    const fait = await deposerRemise('9', attendue, RAPPORT);
    expect([fait.ok, fait.vue.remises[0].version]).toEqual([true, 1]);
    expect(requetes[0].open).toHaveBeenCalledWith('PUT', 'https://planner.test/api/conventions-stage/9/remises/rapport/fichier');
    expect(requetes[0].entetes).toMatchObject({ 'If-None-Match': '*', 'Content-Type': 'application/pdf', 'X-Nom-Fichier': 'rapport%20%C3%A9t%C3%A9.pdf', 'X-Client': 'mobile' });
    await deposerRemise('9', { ...attendue, version: 3 }, RAPPORT);
    expect(requetes[1].entetes['If-Match']).toBe('"3"');
    expect(requetes[1].entetes).not.toHaveProperty('If-None-Match');
  });

  test('déposé, mais la relecture échoue : c’est quand même déposé', async () => {
    planner.mockRejectedValue(new Error('coupure'));
    serveur([200]);
    expect(await deposerRemise('9', attendue, RAPPORT)).toEqual({ ok: true, vue: null });
  });

  test('jeton expiré : renouvelé, puis rejoué une seule fois', async () => {
    serveur([401], [401]);
    expect((await deposerRemise('9', attendue, RAPPORT)).raison).toBe('session');
    expect(renouvelerJetons).toHaveBeenCalledTimes(1);
    expect(requetes).toHaveLength(2);
  });

  test('hors connexion : rien ne part', async () => {
    mockReseau.etat = { isConnected: false };
    serveur();
    expect(await deposerRemise('9', attendue, RAPPORT)).toEqual({ ok: false, raison: 'horsLigne' });
    expect(requetes).toHaveLength(0);
  });

  test.each([
    [[400], 'format'], [[404], 'interdit'], [[409, 'REMISES_CLOSES'], 'clos'], [[409, 'REMISE_PAPIER_FIGEE'], 'papier'], [[413], 'tropLourd'], [[503], 'occupe'],
  ])('refus %j : %s', async (reponse, raison) => {
    serveur(reponse);
    expect(await deposerRemise('9', attendue, RAPPORT)).toMatchObject({ ok: false, raison });
  });
});

describe('une réponse qui manque', () => {
  test.each([
    ['coupure, fichier arrivé', 'coupure', arrivee(1), { ok: true }],
    ['coupure, rien d’arrivé', 'coupure', fiche(), { ok: false, raison: 'nonConfirme' }],
    ['second essai d’un fichier déjà arrivé (412)', [412], arrivee(1), { ok: true }],
    ['un autre fichier a pris la place (412)', [412], arrivee(1, 5), { ok: false, raison: 'modifie' }],
    ['erreur du serveur, rien d’arrivé', [500], fiche(), { ok: false, raison: 'nonConfirme' }],
  ])('%s : la fiche relue tranche', async (_nom, reponse, lue, attendu) => {
    planner.mockResolvedValue(lue);
    serveur(reponse);
    expect(await deposerRemise('9', attendue, RAPPORT)).toMatchObject(attendu);
  });

  test('coupure, et la fiche ne se relit pas : non confirmé, jamais « déposé »', async () => {
    planner.mockRejectedValue(new Error('coupure'));
    serveur('coupure');
    expect(await deposerRemise('9', attendue, RAPPORT)).toEqual({ ok: false, raison: 'nonConfirme' });
  });

  test('« Arrêter » : arrêté si rien n’est arrivé, déposé si le fichier était déjà parti en entier', async () => {
    for (const [lue, attendu] of [[fiche(), { ok: false, raison: 'arrete' }], [arrivee(1), { ok: true }]]) {
      planner.mockResolvedValue(lue);
      serveur(null);
      const controle = new AbortController();
      const envoi = deposerRemise('9', attendue, RAPPORT, { signal: controle.signal });
      for (let i = 0; i < 10; i += 1) await Promise.resolve();
      controle.abort();
      expect(await envoi).toMatchObject(attendu);
    }
  });
});
