// Rôle : cycle de vie d'un appel hors ligne (MOB-08) : ancrage client du verrou d'horloge, lecture d'une préparation échue, rafraîchissement et envoi conclu sans écraser un reçu.
const mockApi = {
  appelHorsLigneDisponible: jest.fn(),
  preparerAppelHorsLigne: jest.fn(),
  deverrouillerAppelHorsLigne: jest.fn(),
  envoyerAppelHorsLigne: jest.fn(),
};
const mockCoffre = {
  purgerExpirees: jest.fn(),
  lireToutes: jest.fn(),
  lire: jest.fn(),
  ecrire: jest.fn(),
  majHorloge: jest.fn(),
  majChoix: jest.fn(),
  sceller: jest.fn(),
  conclure: jest.fn(),
  supprimer: jest.fn(),
  purgerCompte: jest.fn(),
};
const mockAppareil = { appareilHorsLigne: jest.fn() };
jest.doMock('../src/appel/horsLigne/api', () => ({ __esModule: true, ...mockApi }));
jest.doMock('../src/appel/horsLigne/coffre', () => ({ __esModule: true, ...mockCoffre }));
jest.doMock('../src/appel/horsLigne/appareil', () => ({ __esModule: true, ...mockAppareil }));
const file = require('../src/appel/horsLigne/file');

const MIDI = new Date(2026, 11, 20, 10, 0, 0).getTime();
const JOUR = '2026-12-20';
const verrou = (base = MIDI) => ({
  serveur_le: base,
  repere_le: base - 60_000,
  expire_le: base + 3 * 86_400_000,
  session_expire_le: base + 5 * 3600_000,
});
const ligne = (extra = {}) => ({
  compte: '7',
  id: '12',
  appareil: '11111111-1111-4111-8111-111111111111',
  repere: 'rep',
  ...verrou(),
  ancre_mur: MIDI,
  ancre_monotone: 0,
  jour: JOUR,
  fuseau: 'Africa/Ouagadougou',
  seance: { id: 12, date: JOUR },
  attendus: [{ id_user: 1, prenom: 'Ada', nom: 'Nom', statut: null }],
  choisis: {},
  etat: 'brouillon',
  lot: null,
  fin: null,
  code: null,
  recu_le: null,
  termine_declare_le: null,
  provenance: null,
  cree_le: MIDI,
  modifie_le: MIDI,
  ...extra,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.setSystemTime(MIDI);
  mockAppareil.appareilHorsLigne.mockResolvedValue('11111111-1111-4111-8111-111111111111');
  mockApi.preparerAppelHorsLigne.mockResolvedValue({
    repere: 'rep',
    ...verrou(),
    fuseau: 'Africa/Ouagadougou',
    seance: { id: 12, date: JOUR },
    attendus: [{ id_user: 1, prenom: 'Ada', nom: 'Nom', statut: null }],
  });
  mockApi.deverrouillerAppelHorsLigne.mockResolvedValue(verrou());
  mockApi.envoyerAppelHorsLigne.mockResolvedValue({
    recu_le: '2026-12-20T10:05:00.000Z',
    termine_declare_le: '2026-12-20T10:04:00.000Z',
    provenance: 'hors_ligne',
  });
  mockCoffre.lire.mockResolvedValue(ligne());
  mockCoffre.lireToutes.mockResolvedValue([]);
});

afterEach(() => {
  jest.useRealTimers();
});

test('préparer garde l instant client où le verrou a été reçu', async () => {
  const resultat = await file.preparer(7, 12);
  expect(mockCoffre.ecrire).toHaveBeenCalledWith(
    expect.objectContaining({ ancre_mur: MIDI, ancre_monotone: 0, serveur_le: MIDI, etat: 'brouillon' })
  );
  expect(resultat).toMatchObject({ ancre_mur: MIDI, ancre_monotone: 0, attendus: [{ id_user: 1, prenom: 'Ada', nom: 'Nom', statut: null }] });
});

test('une coche une heure après le verrou reste recevable grâce à l ancrage gardé', async () => {
  jest.advanceTimersByTime(3600_000);
  const resultat = await file.choisir(7, '12', 1, 'present');
  expect(resultat.refus).toBeUndefined();
  expect(mockCoffre.majChoix).toHaveBeenCalledWith(7, '12', {
    1: { statut: 'present', declare: MIDI + 3600_000, ecoule: 3_660_000 },
  });
});

test('une préparation échue perd ses noms et son lot dès la lecture', async () => {
  mockCoffre.lire.mockResolvedValue(
    ligne({ expire_le: MIDI - 1, attendus: [{ id_user: 1, prenom: 'Ada', nom: 'Nom' }], choisis: { 1: { statut: 'present' } }, lot: { lot: 'L' } })
  );
  const lue = await file.preparation(7, '12');
  expect(mockCoffre.conclure).toHaveBeenCalledWith(7, '12', 'brouillon', expect.objectContaining({ code: null }), true);
  expect(lue).toMatchObject({ attendus: [], choisis: {}, lot: null, fin: null });
});

test('une préparation encore valable n est pas purgée à la lecture', async () => {
  const lue = await file.preparation(7, '12');
  expect(mockCoffre.conclure).not.toHaveBeenCalled();
  expect(lue.attendus).toHaveLength(1);
});

test('rafraîchir en ligne réancre l horloge avec l instant client', async () => {
  jest.advanceTimersByTime(60_000);
  const recu = await file.rafraichir(7, '12');
  expect(recu).toEqual(verrou());
  expect(mockCoffre.majHorloge).toHaveBeenCalledWith(7, '12', verrou(), {
    ancre_mur: MIDI + 60_000,
    ancre_monotone: expect.any(Number),
  });
});

test('un droit retiré au rafraîchissement conclut en refusé et purge les noms', async () => {
  mockApi.deverrouillerAppelHorsLigne.mockRejectedValueOnce({ code: 'DROIT_RETIRE' });
  expect(await file.rafraichir(7, '12')).toBeNull();
  expect(mockCoffre.conclure).toHaveBeenCalledWith(7, '12', 'refuse', { code: 'DROIT_RETIRE' }, true);
});

test('un envoi reçu conclut une seule fois, en effaçant les noms', async () => {
  const scellee = ligne({ etat: 'attente', lot: { lot: 'L', fin: {}, choix: [] } });
  const resultat = await file.envoyer(scellee);
  expect(resultat).toEqual(expect.objectContaining({ etat: 'envoye', provenance: 'hors_ligne' }));
  expect(mockCoffre.conclure).toHaveBeenCalledWith(
    '7',
    '12',
    'envoye',
    expect.objectContaining({ provenance: 'hors_ligne' }),
    true,
    true
  );
});

test('un envoi hors réseau laisse le lot en attente et conclut avec le garde', async () => {
  mockApi.envoyerAppelHorsLigne.mockRejectedValueOnce({ code: 'RESEAU' });
  const resultat = await file.envoyer(ligne({ etat: 'attente', lot: { lot: 'L' } }));
  expect(resultat).toEqual({ etat: 'attente', code: 'RESEAU' });
  expect(mockCoffre.conclure).toHaveBeenCalledWith('7', '12', 'attente', { code: 'RESEAU' }, false, true);
});
