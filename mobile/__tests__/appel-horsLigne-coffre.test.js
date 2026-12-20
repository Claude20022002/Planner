// Rôle : coffre chiffré (MOB-08) : refus sans SQLCipher ou avec une clé invalide, purge complète au reçu, réancrage du verrou.
const mockBase = {
  getFirstAsync: jest.fn(),
  execAsync: jest.fn(),
  runAsync: jest.fn(),
  getAllAsync: jest.fn(),
  closeAsync: jest.fn(),
};
const mockSqlite = { openDatabaseAsync: jest.fn() };
const mockAppareil = { cleDuCoffre: jest.fn() };
jest.doMock('expo-sqlite', () => ({ __esModule: true, ...mockSqlite }));
jest.doMock('../src/appel/horsLigne/appareil', () => ({ __esModule: true, ...mockAppareil }));

let coffre;
const CLE = 'a'.repeat(64);

beforeEach(() => {
  jest.clearAllMocks();
  jest.resetModules();
  mockAppareil.cleDuCoffre.mockResolvedValue(CLE);
  mockSqlite.openDatabaseAsync.mockResolvedValue(mockBase);
  mockBase.getFirstAsync.mockResolvedValue({ cipher_version: '4.5.6' });
  mockBase.execAsync.mockResolvedValue(undefined);
  mockBase.runAsync.mockResolvedValue(undefined);
  mockBase.closeAsync.mockResolvedValue(undefined);
  coffre = require('../src/appel/horsLigne/coffre');
});

test('sans SQLCipher, le coffre refuse de s ouvrir et ne pose aucune clé', async () => {
  mockBase.getFirstAsync.mockResolvedValueOnce(null);
  await expect(coffre.lire(7, '12')).rejects.toThrow('COFFRE_NON_CHIFFRE');
  expect(mockBase.closeAsync).toHaveBeenCalled();
  expect(mockBase.execAsync).not.toHaveBeenCalled();
});

test('une clé qui n a pas 32 octets est refusée avant d ouvrir la base', async () => {
  mockAppareil.cleDuCoffre.mockResolvedValueOnce('abc');
  await expect(coffre.lire(7, '12')).rejects.toThrow('CLE_INVALIDE');
  expect(mockSqlite.openDatabaseAsync).not.toHaveBeenCalled();
});

test('un reçu purge noms, choix, lot et fin, et ne remplace qu un lot en attente', async () => {
  await coffre.conclure(7, '12', 'envoye', { recu_le: 'r', provenance: 'hors_ligne' }, true, true);
  const [requete, ...valeurs] = mockBase.runAsync.mock.calls[0];
  expect(requete).toContain("attendus = '[]'");
  expect(requete).toContain("choisis = '{}'");
  expect(requete).toContain('lot = NULL');
  expect(requete).toContain('fin = NULL');
  expect(requete).toContain("AND etat = 'attente'");
  expect(valeurs.slice(0, 5)).toEqual(['envoye', null, 'r', null, 'hors_ligne']);
});

test('un refus sans purge garde le brouillon et n exige pas l état attente', async () => {
  await coffre.conclure(7, '12', 'refuse', { code: 'APPEL_MODIFIE' }, false);
  const [requete] = mockBase.runAsync.mock.calls[0];
  expect(requete).not.toContain('attendus =');
  expect(requete).not.toContain("AND etat = 'attente'");
});

test('un verrou rafraîchi enregistre l ancrage client sans toucher au dernier choix', async () => {
  const verrou = { serveur_le: 1000, repere_le: 900, expire_le: 5000, session_expire_le: 4000 };
  await coffre.majHorloge(7, '12', verrou, { ancre_mur: 1004, ancre_monotone: 44 });
  const [requete, ...valeurs] = mockBase.runAsync.mock.calls[0];
  expect(requete).toContain('ancre_mur = COALESCE(?, ancre_mur)');
  expect(requete).toContain('ancre_monotone = COALESCE(?, ancre_monotone)');
  expect(requete).not.toContain('modifie_le');
  expect(valeurs).toEqual([1000, 900, 5000, 4000, 1004, 44, '7', '12']);
});
