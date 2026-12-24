// Rôle : la file des vignettes ne se bloque pas (délai, hôte démonté) et une vignette démontée ne télécharge pas.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockMode = { valeur: 'auto' };
const mockCache = { fichiers: new Map() };
const mockLectures = { ids: [], attentes: new Map() };
const mockMoteurs = { n: 0 };

jest.mock('../src/apercu/reseau', () => ({
  useModeTelechargement: () => mockMode.valeur,
  modeTelechargement: () => mockMode.valeur,
}));
jest.mock('../src/apercu/dossier', () => ({
  dossierApercu: () => ({ uri: 'file:///cache/apercu/ecole/42' }),
}));
jest.mock('../src/apercu/vignetteCache', () => ({
  lireVignette: (cle) => mockCache.fichiers.get(cle) ?? null,
  ecrireVignette: async (cle) => {
    const fichier = { uri: `file:///cache/apercu/ecole/42/vignette-${cle}.jpg` };
    mockCache.fichiers.set(cle, fichier);
    return fichier;
  },
  cleVignette: (source, id, taille) => `${source}-${id}-${taille || 0}`,
}));
jest.mock('../src/apercu/charge', () => ({
  copieAnnonce: jest.fn(() => null),
  telechargerAnnonce: jest.fn(() => ({
    promesse: Promise.resolve({ uri: 'file:///piece.pdf', base64: async () => 'AAA' }),
    annuler() {},
    interrompre() {},
  })),
  dejaLa: jest.fn(() => null),
  lancerLien: jest.fn((source, id) => {
    mockLectures.ids.push(String(id));
    const attente = mockLectures.attentes.get(String(id));
    const fichier = { uri: `file:///support-${id}.pdf`, base64: async () => 'AAA' };
    return {
      promesse: attente ? attente.then(() => fichier) : Promise.resolve(fichier),
      annuler() {},
      interrompre() {
        const coupe = mockLectures.attentes.get(`coupe-${id}`);
        if (coupe) coupe();
      },
    };
  }),
}));
jest.mock('../src/apercu/MoteurPdfVignette', () => {
  const ReactMock = require('react');
  const { View } = require('react-native');
  const MoteurPdfVignette = () => {
    mockMoteurs.n += 1;
    return ReactMock.createElement(View, { testID: 'moteur-pdf' });
  };
  return { __esModule: true, default: MoteurPdfVignette };
});

const vider = async () => {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
};

const suivre = (promesse) => {
  const suivi = { etat: 'attente', valeur: null, erreur: null };
  promesse.then(
    (valeur) => {
      suivi.etat = 'resolu';
      suivi.valeur = valeur;
    },
    (erreur) => {
      suivi.etat = 'rejete';
      suivi.erreur = erreur;
    },
  );
  return suivi;
};

beforeEach(() => {
  mockMode.valeur = 'auto';
  mockCache.fichiers.clear();
  mockLectures.ids = [];
  mockLectures.attentes.clear();
  mockMoteurs.n = 0;
  const { reinitialiserFile } = require('../src/apercu/fileVignettes');
  reinitialiserFile();
  const { reinitialiserHotesPdf } = require('../src/apercu/AtelierPdfVignette');
  reinitialiserHotesPdf();
  const vignettes = require('../src/apercu/vignettes');
  const { demanderRenduPdf } = require('../src/apercu/atelierPdf');
  vignettes.definirRenduPdf((fichier) => demanderRenduPdf(fichier));
  vignettes.definirRenduImage(async () => '/9j/4AAQ');
});

afterEach(() => {
  const { finirRenduPdf, travailPdfCourant } = require('../src/apercu/atelierPdf');
  if (travailPdfCourant()) finirRenduPdf(null, new Error('fin-test'));
  jest.useRealTimers();
});

test('un rendu PDF qui ne répond jamais est rejeté, et la vignette suivante se rend', async () => {
  jest.useFakeTimers();
  const { obtenirVignette } = require('../src/apercu/vignettes');
  const { finirRenduPdf, travailPdfCourant } = require('../src/apercu/atelierPdf');
  const premiere = suivre(obtenirVignette({ mode: 'auto', source: 'support', id: '1', mime: 'application/pdf', taille: 10 }));
  const seconde = suivre(obtenirVignette({ mode: 'auto', source: 'support', id: '2', mime: 'application/pdf', taille: 11 }));
  await act(async () => {
    await vider();
  });
  expect(travailPdfCourant()).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(15000);
    await vider();
  });
  expect(premiere.etat).toBe('rejete');
  await act(async () => {
    await vider();
  });
  expect(travailPdfCourant()).toBeTruthy();
  await act(async () => {
    finirRenduPdf('/9j/4AAQ');
    await vider();
  });
  expect(seconde.etat).toBe('resolu');
  expect(seconde.valeur.uri).toContain('support-2');
});

test('l’hôte démonté pendant un rendu : le travail est rejeté, une autre vignette reprend le moteur', async () => {
  const AtelierPdfVignette = require('../src/apercu/AtelierPdfVignette').default;
  const { demanderRenduPdf } = require('../src/apercu/atelierPdf');
  let premier;
  let second;
  await act(async () => {
    premier = create(<AtelierPdfVignette />);
    second = create(<AtelierPdfVignette />);
  });
  let rendu;
  await act(async () => {
    rendu = demanderRenduPdf({ uri: 'file:///a.pdf', base64: async () => 'AAA' });
  });
  const suivi = suivre(rendu);
  expect(premier.root.findAllByProps({ testID: 'moteur-pdf' }).length).toBeGreaterThan(0);
  await act(async () => {
    premier.unmount();
  });
  await act(async () => {
    await vider();
  });
  expect(suivi.etat).toBe('rejete');
  mockMoteurs.n = 0;
  let suivant;
  await act(async () => {
    suivant = demanderRenduPdf({ uri: 'file:///b.pdf', base64: async () => 'AAA' });
  });
  const suiviSuivant = suivre(suivant);
  expect(second.root.findAllByProps({ testID: 'moteur-pdf' }).length).toBeGreaterThan(0);
  await act(async () => {
    second.unmount();
  });
  await act(async () => {
    await vider();
  });
  expect(suiviSuivant.etat).toBe('rejete');
});

test('une vignette démontée avant son tour ne déclenche aucun téléchargement', async () => {
  const vignettes = require('../src/apercu/vignettes');
  vignettes.definirRenduPdf(async () => '/9j/4AAQ');
  let liberer;
  mockLectures.attentes.set(
    '1',
    new Promise((resolve) => {
      liberer = resolve;
    }),
  );
  const premiere = suivre(vignettes.obtenirVignette({ mode: 'auto', source: 'support', id: '1', mime: 'application/pdf', taille: 10 }));
  const controle = new AbortController();
  const seconde = suivre(
    vignettes.obtenirVignette({
      mode: 'auto',
      source: 'support',
      id: '2',
      mime: 'application/pdf',
      taille: 11,
      signal: controle.signal,
    }),
  );
  await vider();
  expect(mockLectures.ids).toEqual(['1']);
  controle.abort();
  liberer();
  await act(async () => {
    await vider();
    await new Promise((r) => setTimeout(r, 30));
    await vider();
  });
  expect(premiere.etat).toBe('resolu');
  expect(mockLectures.ids).toEqual(['1']);
  expect(seconde.etat).toBe('rejete');
});
