// Rôle : choix du fichier d'une copie selon la nature du travail (COU-19) : le sélecteur reçoit les formats du devoir, et un autre fichier est refusé avant l'envoi, même si le téléphone l'a proposé.
const mockDocument = jest.fn();
jest.mock('expo-document-picker', () => ({ getDocumentAsync: (...a) => mockDocument(...a) }));
jest.mock('expo-file-system', () => ({ File: class {} }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://ecole.exemple.org/api' }));
jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}) }));
jest.mock('../src/api/envoiFichier', () => ({ __esModule: true, default: jest.fn() }));
const mockOctets = jest.fn();
jest.mock('../src/apercu/octets', () => ({ premiersOctets: (...a) => mockOctets(...a) }));
const mockEffacer = jest.fn();
jest.mock('../src/fichiers/copies', () => ({ effacerCopie: (...a) => mockEffacer(...a) }));

const { choisirCopie } = require('../src/devoir/copie');
const { TYPES_PAR_NATURE } = require('../../shared/devoirs/natures.js');

const latin1 = (texte) => Uint8Array.from(texte, (c) => c.charCodeAt(0));
const ZIP = Uint8Array.from([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]);
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const POWERPOINT = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
const FICHIERS = {
  pdf: ['application/pdf', latin1('%PDF-1.7')],
  docx: [WORD, ZIP],
  pptx: [POWERPOINT, ZIP],
  png: ['image/png', Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  jpg: ['image/jpeg', Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])],
  webp: ['image/webp', latin1('RIFF\0\0\0\0WEBP')],
  doc: ['application/msword', Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])],
};
// Le tableau du plan, écrit en clair
const ACCEPTES = { rapport: ['pdf', 'docx'], presentation: ['pdf', 'pptx'], manuscrit: ['pdf', 'png', 'jpg', 'webp'], autre: ['pdf', 'docx', 'pptx', 'png', 'jpg', 'webp'] };
const choisir = (nature, famille, { mimeType = FICHIERS[famille][0], name = `copie.${famille}` } = {}) => {
  mockDocument.mockResolvedValueOnce({ canceled: false, assets: [{ uri: 'file:///cache/copie', name, mimeType, size: 8 }] });
  mockOctets.mockResolvedValueOnce(FICHIERS[famille][1]);
  return choisirCopie(nature);
};

beforeEach(() => jest.clearAllMocks());

describe.each(Object.keys(ACCEPTES))('nature « %s »', (nature) => {
  test.each(Object.keys(FICHIERS))('%s', async (famille) => {
    const choisi = await choisir(nature, famille);
    expect(mockDocument.mock.calls[0][0].type).toEqual([...TYPES_PAR_NATURE[nature]]);
    if (ACCEPTES[nature].includes(famille)) {
      expect(choisi.ok).toBe(true);
      expect(mockEffacer).not.toHaveBeenCalled();
    } else {
      expect(choisi).toEqual({ ok: false, raison: 'signature' });
      expect(mockEffacer).toHaveBeenCalledWith('file:///cache/copie');
    }
  });
});

test('sans nature : tous les formats, comme avant', async () => {
  for (const famille of ACCEPTES.autre) expect((await choisir(undefined, famille)).ok).toBe(true);
});

test('type annoncé absent : le nom sépare Word de PowerPoint', async () => {
  expect((await choisir('rapport', 'pptx', { mimeType: undefined })).ok).toBe(false);
  expect((await choisir('presentation', 'pptx', { mimeType: 'application/octet-stream', name: 'Exposé.PPTX' })).ok).toBe(true);
  expect((await choisir('rapport', 'docx', { mimeType: undefined })).ok).toBe(true);
});

test('une photo renommée en PDF reste refusée', async () => {
  expect((await choisir('rapport', 'png', { mimeType: 'application/pdf', name: 'rapport.pdf' })).ok).toBe(false);
});
