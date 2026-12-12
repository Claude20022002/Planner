/**
 * Envoi d'un justificatif (VSC-03a, lot 2) : corps brut sans nom de fichier, en-têtes, refus par code,
 * coupure réseau, jeton expiré renouvelé puis envoi rejoué une fois, et aucune file d'envoi.
 */
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message || `Erreur ${statut}`);
      this.statut = statut;
      this.code = code;
    }
  }
  return { ErreurApi, entetesAuthentifies: () => ({ 'X-Client': 'mobile', Authorization: 'Bearer acces-1' }), planner: jest.fn() };
});

const { planner } = require('../src/api/client');
const { deposer, mesAbsences, mesDepots, retirerDepot } = require('../src/justificatifs/api');

const FICHIER = { uri: 'file:///cache/photo-1.jpg', type: 'image/jpeg', octets: 1234 };
const BLOB = { size: 1234, taille: 'blob-de-test' };
const lecture = { ok: true, status: 200, blob: async () => BLOB };
// Ce que renvoie l'intercepteur de fichiers d'Expo quand il ne trouve pas le fichier : un 404 et 14 octets de texte
const LECTURE_RATEE = { ok: false, status: 404, blob: async () => ({ size: 14 }) };
// Le serveur accepterait tout : seule la lecture du fichier peut empêcher l'envoi
const serveurAccepte = (lectures) => global.fetch.mockImplementation(async (url, options) => (options?.method === 'POST' ? reponse(201, { id: 1 }) : lectures.shift()));
const envois = () => global.fetch.mock.calls.filter(([, options]) => options?.method === 'POST');
const reponse = (status, corps) => ({ status, ok: status >= 200 && status < 300, text: async () => JSON.stringify(corps) });

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = jest.fn();
  planner.mockResolvedValue({ data: [] });
});

test('le dépôt envoie le fichier en corps brut, avec son type et la session, et AUCUN nom de fichier', async () => {
  global.fetch.mockResolvedValueOnce(lecture).mockResolvedValueOnce(reponse(201, { id: 4, statut: 'en_attente' }));
  const depot = await deposer([12, 13], FICHIER);
  expect(depot).toEqual({ id: 4, statut: 'en_attente' });
  const [url, options] = global.fetch.mock.calls[1];
  expect(url).toBe('https://planner.test/api/justificatifs?seances=12,13');
  expect(url).not.toMatch(/nom=|name=|filename/i);
  expect(options.method).toBe('POST');
  expect(options.body).toBe(BLOB);
  expect(options.headers['Content-Type']).toBe('image/jpeg');
  expect(options.headers.Authorization).toBe('Bearer acces-1');
  expect(JSON.stringify(options.headers)).not.toMatch(/photo-1|\.jpg/);
});

test('un refus du serveur lève une erreur portant son code, sans rien envoyer d\'autre', async () => {
  global.fetch.mockResolvedValueOnce(lecture).mockResolvedValueOnce(reponse(400, { message: 'PDF actif', code: 'PDF_ACTIF' }));
  await expect(deposer([1], FICHIER)).rejects.toMatchObject({ statut: 400, code: 'PDF_ACTIF' });
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('sans réseau : erreur RESEAU, aucune nouvelle tentative automatique, aucun fichier gardé nulle part', async () => {
  global.fetch.mockResolvedValueOnce(lecture).mockRejectedValueOnce(new Error('Network request failed'));
  await expect(deposer([1], FICHIER)).rejects.toMatchObject({ statut: 0, code: 'RESEAU' });
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('jeton expiré : la session est renouvelée par une lecture, puis l\'envoi est rejoué une seule fois', async () => {
  global.fetch.mockResolvedValueOnce(lecture).mockResolvedValueOnce(reponse(401, { code: 'TOKEN_EXPIRED' })).mockResolvedValueOnce(reponse(201, { id: 9 }));
  expect(await deposer([1], FICHIER)).toEqual({ id: 9 });
  expect(planner).toHaveBeenCalledWith('/justificatifs/mes');
  expect(global.fetch).toHaveBeenCalledTimes(3);
});

test('deux 401 de suite : l\'erreur remonte, l\'envoi n\'est pas rejoué à l\'infini', async () => {
  global.fetch.mockResolvedValueOnce(lecture).mockResolvedValue(reponse(401, { code: 'TOKEN_EXPIRED' }));
  await expect(deposer([1], FICHIER)).rejects.toMatchObject({ statut: 401 });
  expect(global.fetch).toHaveBeenCalledTimes(3);
});

test('lectures et retrait passent par le client partagé, sans motif ni fichier dans l\'adresse', async () => {
  planner.mockResolvedValueOnce({ data: [{ id_affectation: 1 }] });
  expect(await mesAbsences()).toEqual([{ id_affectation: 1 }]);
  expect(planner).toHaveBeenLastCalledWith('/justificatifs/absences');
  planner.mockResolvedValueOnce({ data: [{ id: 3 }] });
  expect(await mesDepots()).toEqual([{ id: 3 }]);
  await retirerDepot(3);
  expect(planner).toHaveBeenLastCalledWith('/justificatifs/3', { method: 'DELETE' });
});

describe('lecture du fichier avant l\'envoi (recette VSC-03a, D-1)', () => {
  test('une lecture en échec (404 « File not found ») ne part JAMAIS : erreur LECTURE, aucun POST', async () => {
    serveurAccepte([LECTURE_RATEE]);
    await expect(deposer([1, 2], FICHIER)).rejects.toMatchObject({ code: 'LECTURE' });
    expect(envois()).toHaveLength(0);
  });

  test('une réponse « ok » dont la taille n\'est pas celle du fichier choisi ne part pas non plus', async () => {
    serveurAccepte([{ ok: true, status: 200, blob: async () => ({ size: 14 }) }]);
    await expect(deposer([1], FICHIER)).rejects.toMatchObject({ code: 'LECTURE' });
    expect(envois()).toHaveLength(0);
  });

  test('un fichier lu vide ne part pas', async () => {
    serveurAccepte([{ ok: true, status: 200, blob: async () => ({ size: 0 }) }]);
    await expect(deposer([1], FICHIER)).rejects.toMatchObject({ code: 'LECTURE' });
    expect(envois()).toHaveLength(0);
  });

  test('une lecture qui lève (fichier effacé du cache) donne LECTURE, pas RESEAU, et rien ne part', async () => {
    global.fetch.mockRejectedValue(new Error('Cannot read file'));
    await expect(deposer([1], FICHIER)).rejects.toMatchObject({ code: 'LECTURE' });
    expect(envois()).toHaveLength(0);
  });

  test('adresse à « % » : si la première lecture échoue, la seconde passe par decodeURI(uri) et le bon fichier part', async () => {
    const uri = 'file:///cache/ExperienceData/%2540anonymous%252Fiplanner-1/ImageManipulator/photo.jpg';
    serveurAccepte([LECTURE_RATEE, lecture]);
    await expect(deposer([1], { ...FICHIER, uri })).resolves.toEqual({ id: 1 });
    expect(global.fetch.mock.calls[0][0]).toBe(uri);
    expect(global.fetch.mock.calls[1][0]).toBe(decodeURI(uri));
    expect(envois()).toHaveLength(1);
    expect(envois()[0][1].body).toBe(BLOB);
  });

  test('une adresse mal encodée ne fait pas planter la seconde lecture : erreur LECTURE', async () => {
    serveurAccepte([LECTURE_RATEE, LECTURE_RATEE]);
    await expect(deposer([1], { ...FICHIER, uri: 'file:///cache/100%.jpg' })).rejects.toMatchObject({ code: 'LECTURE' });
    expect(envois()).toHaveLength(0);
  });
});
