// Rôle : copies de l'aperçu isolées par école et par compte, purgées à la déconnexion (avenant 6, lot 13i), comme celles des documents (lot 13l) : dossier, titulaire gardé pour un démarrage hors réseau, purges appelées par la session.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { __disque } from 'expo-file-system';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/cache', () => {
  const reel = jest.requireActual('../src/cache');
  return { ...reel, viderCache: jest.fn((...args) => reel.viderCache(...args)) };
});
const mockOrigine = { valeur: 'https://ecole-a.exemple.org' };
jest.mock('../src/config', () => ({ origine: () => mockOrigine.valeur, apiPlanner: () => `${mockOrigine.valeur}/api` }));
jest.mock('expo-file-system', () => {
  const dossiers = new Set();
  class Directory {
    constructor(...parties) { this.uri = parties.map((p) => (typeof p === 'string' ? p : p.uri)).join('/'); }
    get exists() { return [...dossiers].some((d) => d === this.uri || d.startsWith(`${this.uri}/`)); }
    create() { dossiers.add(this.uri); }
    delete() { for (const d of [...dossiers]) if (d === this.uri || d.startsWith(`${this.uri}/`)) dossiers.delete(d); }
  }
  class File {}
  return { Directory, File, Paths: { cache: 'cache' }, __disque: dossiers };
});
jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-network', () => ({}));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-intent-launcher', () => ({}));

const dossier = require('../src/apercu/dossier');
const { poserTitulaire } = require('../src/titulaire');

beforeEach(async () => {
  __disque.clear();
  mockOrigine.valeur = 'https://ecole-a.exemple.org';
  dossier.definirTitulaire(null);
  await require('@react-native-async-storage/async-storage').clear();
});

describe('dossier de l’aperçu', () => {
  test('deux comptes de la même école, ou le même compte sur deux serveurs : deux dossiers', () => {
    dossier.definirTitulaire(42);
    const a42 = dossier.dossierApercu().uri;
    dossier.definirTitulaire(43);
    const a43 = dossier.dossierApercu().uri;
    mockOrigine.valeur = 'https://ecole-b.exemple.org';
    const b43 = dossier.dossierApercu().uri;
    expect(new Set([a42, a43, b43]).size).toBe(3);
    expect(a42).toBe(`cache/apercu/${dossier.empreinte('https://ecole-a.exemple.org')}/42`);
    expect(dossier.empreinte('https://ecole-a.exemple.org')).toMatch(/^[0-9a-f]{8}$/);
  });

  test('hors session, le dossier est refusé', () => {
    expect(() => dossier.dossierApercu()).toThrow('hors session');
    dossier.definirTitulaire('');
    expect(() => dossier.dossierApercu()).toThrow('hors session');
  });

  test('le titulaire est retrouvé au démarrage hors réseau, pas après une déconnexion', async () => {
    dossier.definirTitulaire(42);
    await new Promise((fin) => setTimeout(fin, 0));
    // Démarrage hors réseau : compte pas encore connu, la clé du cache est encore là (pas de déconnexion entre-temps)
    poserTitulaire(undefined);
    expect(dossier.titulaireCourant()).toBeNull();
    expect(await dossier.restaurerTitulaire()).toBe('42');
    // Déconnecté : la copie ne se relit plus, avant même que le cache de l'application soit vidé, titulaire compris
    dossier.definirTitulaire(null);
    expect(await dossier.restaurerTitulaire()).toBeNull();
    await require('../src/cache').viderCache();
    expect(await dossier.restaurerTitulaire()).toBeNull();
  });

  test('viderApercu efface toutes les copies, de tous les comptes', () => {
    dossier.definirTitulaire(42);
    dossier.dossierApercu();
    dossier.definirTitulaire(43);
    dossier.dossierApercu();
    __disque.add('cache/bibliotheque');
    dossier.viderApercu();
    expect([...__disque]).toEqual(['cache/bibliotheque']);
  });
});

test('viderCopiesDocuments efface cache/bibliotheque : copies, morceaux et fiches de reprise (lot 13l)', () => {
  const { viderCopiesDocuments } = jest.requireActual('../src/documents/fichiers');
  __disque.add('cache/bibliotheque');
  __disque.add('cache/apercu/0000/42');
  viderCopiesDocuments();
  expect([...__disque]).toEqual(['cache/apercu/0000/42']);
  // Rien à effacer : sans erreur
  expect(() => viderCopiesDocuments()).not.toThrow();
});

describe('la session tient le titulaire et purge les copies', () => {
  const mockSession = { perdue: null, me: null };
  jest.doMock('../src/apercu/dossier', () => ({ definirTitulaire: jest.fn(), restaurerTitulaire: jest.fn(async () => null), viderApercu: jest.fn() }));
  jest.doMock('../src/api/client', () => {
    class ErreurApi extends Error {
      constructor(statut, message, code) { super(message); this.statut = statut; this.code = code; }
    }
    return {
      ErreurApi,
      chargerJetons: jest.fn(async () => ({ acces: 'a', renouvellement: 'r' })),
      definirJetons: jest.fn(async () => {}),
      definirSurSessionPerdue: (rappel) => { mockSession.perdue = rappel; },
      jetonsCourants: () => ({ renouvellement: 'r' }),
      planner: jest.fn(async (chemin) => (chemin === '/auth/me' ? mockSession.me() : {})),
    };
  });
  jest.doMock('../src/documents/fichiers', () => ({ viderCopiesDocuments: jest.fn() }));
  jest.doMock('../src/compte/carriere', () => ({ oublierCarriere: jest.fn(async () => {}) }));
  jest.doMock('../src/compte/photo', () => ({ oublierPhotos: jest.fn(async () => {}) }));
  jest.doMock('../src/push', () => ({ desinscrireDesNotifications: jest.fn(async () => {}), inscrireSiAutorise: jest.fn(async () => {}) }));
  jest.doMock('../src/refus/phrase', () => ({ lireRefus: () => null }));

  const monter = async () => {
    const { AuthProvider, useAuth } = require('../src/auth/AuthContext');
    const vue = {};
    const Sonde = () => { Object.assign(vue, useAuth()); return null; };
    await act(async () => { create(<AuthProvider><Sonde /></AuthProvider>); });
    return vue;
  };

  beforeEach(() => jest.clearAllMocks());

  test('le compte accueilli devient titulaire ; la déconnexion l’oublie et vide les copies', async () => {
    mockSession.me = async () => ({ user: { id_user: 42, role: 'etudiant' } });
    const vue = await monter();
    const suivi = require('../src/apercu/dossier');
    expect(suivi.definirTitulaire).toHaveBeenCalledWith(42);
    await act(async () => { await vue.deconnexion(); });
    expect(suivi.definirTitulaire).toHaveBeenLastCalledWith(null);
    expect(suivi.viderApercu).toHaveBeenCalledTimes(1);
    expect(require('../src/documents/fichiers').viderCopiesDocuments).toHaveBeenCalledTimes(1);
  });

  test('une session perdue vide aussi les copies', async () => {
    mockSession.me = async () => ({ user: { id_user: 42, role: 'etudiant' } });
    await monter();
    const suivi = require('../src/apercu/dossier');
    await act(async () => { mockSession.perdue(); });
    expect(suivi.viderApercu).toHaveBeenCalledTimes(1);
    expect(require('../src/documents/fichiers').viderCopiesDocuments).toHaveBeenCalledTimes(1);
  });

  test('démarrage hors réseau : le titulaire est relu du cache', async () => {
    const { ErreurApi } = require('../src/api/client');
    mockSession.me = async () => { throw new ErreurApi(0, 'réseau', 'RESEAU'); };
    await monter();
    expect(require('../src/apercu/dossier').restaurerTitulaire).toHaveBeenCalledTimes(1);
    expect(require('../src/apercu/dossier').viderApercu).not.toHaveBeenCalled();
  });

  test('démarrage sans jetons : la purge finit avant déconnecté, même si une étape échoue', async () => {
    require('../src/api/client').chargerJetons.mockResolvedValueOnce(null);
    const { viderCache } = require('../src/cache');
    let fin;
    const porte = new Promise((resoudre) => { fin = resoudre; });
    viderCache.mockImplementationOnce(() => porte);
    require('../src/apercu/dossier').viderApercu.mockImplementationOnce(() => { throw new Error('disque'); });
    const vue = {};
    const { AuthProvider, useAuth } = require('../src/auth/AuthContext');
    const Sonde = () => { Object.assign(vue, useAuth()); return null; };
    await act(async () => { create(<AuthProvider><Sonde /></AuthProvider>); });
    expect(vue.etat).toBe('chargement');
    expect(require('../src/documents/fichiers').viderCopiesDocuments).toHaveBeenCalledTimes(1);
    expect(viderCache).toHaveBeenCalledTimes(1);
    await act(async () => { fin(); await porte; });
    expect(vue.etat).toBe('deconnecte');
  });
});
