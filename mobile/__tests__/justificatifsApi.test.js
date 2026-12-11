jest.mock('../src/config', () => ({ apiPlanner: () => 'https://ecole.test/api' }));
jest.mock('../src/api/client', () => ({
  planner: jest.fn(),
  entetesAuthentifies: () => ({ 'X-Client': 'mobile', Authorization: 'Bearer jeton' }),
  ErreurApi: class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  },
}));
jest.mock('expo-file-system', () => ({
  File: class {
    constructor(uri) { this.uri = uri; }
    bytes() { return Promise.resolve(Uint8Array.from([9, 8, 7]).buffer); }
  },
}));

/**
 * Quatre routes de l'étudiant : corps brut, aucun nom de fichier, aucun id_user, aucune file.
 */
import { ErreurApi, planner } from '../src/api/client';
import { deposer, lireAbsences, lireDepots, retirer, sonderAbsences } from '../src/justificatifs/api';

beforeEach(() => {
  planner.mockReset();
  global.fetch = jest.fn();
});

test('les lectures et le retrait passent par les quatre routes de l’étudiant', async () => {
  planner.mockResolvedValue({ data: [{ id_affectation: 12 }] });
  await expect(lireAbsences()).resolves.toEqual([{ id_affectation: 12 }]);
  expect(planner).toHaveBeenCalledWith('/justificatifs/absences?du=&au=');
  planner.mockResolvedValue({ data: [{ id: 4, statut: 'en_attente' }] });
  await expect(lireDepots()).resolves.toEqual([{ id: 4, statut: 'en_attente' }]);
  expect(planner).toHaveBeenCalledWith('/justificatifs/mes');
  planner.mockResolvedValue({ id: 4 });
  await retirer(4);
  expect(planner).toHaveBeenCalledWith('/justificatifs/4', { method: 'DELETE' });
});

test('le dépôt envoie le corps brut, sans nom de fichier et sans id_user', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    status: 201,
    text: async () => JSON.stringify({ id: 4, statut: 'en_attente' }),
  });
  await deposer([12, 13], { uri: 'cache://piece.jpg', mime: 'image/jpeg' });
  expect(global.fetch).toHaveBeenCalledTimes(1);
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe('https://ecole.test/api/justificatifs?seances=12,13');
  expect(url).not.toMatch(/nom|id_user|filename/i);
  expect(options.method).toBe('POST');
  expect(options.headers['Content-Type']).toBe('image/jpeg');
  expect(options.headers.Authorization).toBe('Bearer jeton');
  expect(options.headers['Content-Disposition']).toBeUndefined();
  expect(options.body).toBeInstanceOf(Uint8Array);
  expect(JSON.stringify(options.headers)).not.toMatch(/id_user/);
  expect(planner).not.toHaveBeenCalled();
});

test('31 absences ne partent pas, et un 404 sans code ne se relance pas', async () => {
  await expect(deposer(Array.from({ length: 31 }, (_, i) => i + 1), { uri: 'cache://a.jpg', mime: 'image/jpeg' }))
    .rejects.toMatchObject({ code: 'SEANCES_TROP_NOMBREUSES' });
  expect(global.fetch).not.toHaveBeenCalled();
  planner.mockRejectedValue(new ErreurApi(404, 'Ressource introuvable'));
  await expect(sonderAbsences()).resolves.toBe(false);
  expect(planner).toHaveBeenCalledTimes(1);
  planner.mockRejectedValue(new ErreurApi(404, 'Absence introuvable', 'ABSENCE_INTROUVABLE'));
  await expect(sonderAbsences()).resolves.toBe(true);
});
