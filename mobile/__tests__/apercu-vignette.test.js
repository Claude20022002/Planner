// Rôle : vignettes d'aperçu en Wi-Fi (MOB-21 A4) : seulement en mode auto, file unique, cache, aucun téléchargement sur données mobiles.
import { enfilerRendu, reinitialiserFile } from '../src/apercu/fileVignettes';
import { modeDuType } from '../src/apercu/signatures';

const mockMode = { valeur: 'auto' };
const mockCache = { fichiers: new Map() };
const mockLectures = { n: 0 };
const mockRendus = { n: 0, actifs: 0, max: 0 };

jest.mock('../src/apercu/reseau', () => ({
  useModeTelechargement: () => mockMode.valeur,
  modeTelechargement: () => mockMode.valeur,
}));
jest.mock('../src/apercu/dossier', () => ({
  dossierApercu: () => ({ uri: 'file:///cache/apercu/ecole/42' }),
}));
jest.mock('../src/apercu/vignetteCache', () => ({
  lireVignette: (cle) => mockCache.fichiers.get(cle) ?? null,
  ecrireVignette: async (cle, uri) => {
    mockCache.fichiers.set(cle, { uri });
    return { uri };
  },
  cleVignette: (source, id, taille) => `${source}-${id}-${taille || 0}`,
}));
jest.mock('../src/apercu/charge', () => ({
  copieAnnonce: jest.fn(() => null),
  telechargerAnnonce: jest.fn(() => {
    mockLectures.n += 1;
    return { promesse: Promise.resolve({ uri: 'file:///piece.pdf', base64: async () => 'AAA' }), annuler() {}, interrompre() {} };
  }),
  dejaLa: jest.fn(() => null),
  lancerLien: jest.fn(() => {
    mockLectures.n += 1;
    return { promesse: Promise.resolve({ uri: 'file:///support.pdf', base64: async () => 'AAA' }), annuler() {}, interrompre() {} };
  }),
}));
jest.mock('../src/documents/fichiers', () => ({
  formatTaille: (n) => (n ? `${n} o` : ''),
  formatDe: () => ({ format: 'PDF' }),
}));

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

beforeEach(() => {
  mockMode.valeur = 'auto';
  mockCache.fichiers.clear();
  mockLectures.n = 0;
  mockRendus.n = 0;
  mockRendus.actifs = 0;
  mockRendus.max = 0;
  reinitialiserFile();
  const vignettes = require('../src/apercu/vignettes');
  const jpeg = '/9j/4AAQ';
  vignettes.definirRenduPdf(async () => {
    mockRendus.n += 1;
    mockRendus.actifs += 1;
    mockRendus.max = Math.max(mockRendus.max, mockRendus.actifs);
    await pause(30);
    mockRendus.actifs -= 1;
    return jpeg;
  });
  vignettes.definirRenduImage(async () => {
    mockRendus.n += 1;
    return jpeg;
  });
});

describe('obtenirVignette', () => {
  test('en mode auto, une vignette PDF est rendue une fois puis relue du cache', async () => {
    const { obtenirVignette } = require('../src/apercu/vignettes');
    const demande = { mode: 'auto', source: 'support', id: '9', mime: 'application/pdf', taille: 2048 };
    const premiere = await obtenirVignette(demande);
    const seconde = await obtenirVignette(demande);
    expect(premiere.uri).toBe(seconde.uri);
    expect(mockRendus.n).toBe(1);
    expect(mockLectures.n).toBe(1);
  });

  test('sur données mobiles, aucune lecture ni aucun rendu', async () => {
    const { obtenirVignette } = require('../src/apercu/vignettes');
    await expect(obtenirVignette({ mode: 'appui', source: 'annonce', id: '7', mime: 'application/pdf', taille: 1024 })).rejects.toThrow('appui');
    expect(mockLectures.n).toBe(0);
    expect(mockRendus.n).toBe(0);
  });

  test('une seule vignette se rend à la fois', async () => {
    const { obtenirVignette } = require('../src/apercu/vignettes');
    await Promise.all([
      obtenirVignette({ mode: 'auto', source: 'support', id: '1', mime: 'application/pdf', taille: 10 }),
      obtenirVignette({ mode: 'auto', source: 'support', id: '2', mime: 'application/pdf', taille: 10 }),
      obtenirVignette({ mode: 'auto', source: 'support', id: '3', mime: 'application/pdf', taille: 10 }),
    ]);
    expect(mockRendus.max).toBe(1);
    expect(mockRendus.n).toBe(3);
  });

  test('un PDF ou une image peut avoir une vignette, un lien non', () => {
    const { peutAvoirVignette } = require('../src/apercu/vignettes');
    expect(peutAvoirVignette('application/pdf')).toBe(true);
    expect(peutAvoirVignette('image/png')).toBe(true);
    expect(peutAvoirVignette('text/html')).toBe(false);
    expect(modeDuType('application/pdf')).toBe('pdf');
  });

  test('mesure : dix supports en mode auto, une vignette à la fois', async () => {
    const { obtenirVignette } = require('../src/apercu/vignettes');
    const debut = Date.now();
    await Promise.all(Array.from({ length: 10 }, (_, i) => obtenirVignette({
      mode: 'auto', source: 'support', id: String(i + 1), mime: 'application/pdf', taille: 100 + i,
    })));
    const duree = Date.now() - debut;
    expect(mockRendus.n).toBe(10);
    expect(mockRendus.max).toBe(1);
    expect(duree).toBeGreaterThanOrEqual(250);
    expect(duree).toBeLessThan(5000);
  });
});

describe('file unique', () => {
  test('deux travaux ne se chevauchent pas', async () => {
    let actifs = 0;
    let max = 0;
    const travail = async () => {
      actifs += 1;
      max = Math.max(max, actifs);
      await pause(20);
      actifs -= 1;
    };
    await Promise.all([enfilerRendu(travail), enfilerRendu(travail)]);
    expect(max).toBe(1);
  });
});
