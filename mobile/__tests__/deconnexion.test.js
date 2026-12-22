// Rôle : D2, la déconnexion passe à « déconnecté » sans attendre le serveur, et POST /auth/logout part avec le jeton lu avant l’effacement.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockJetons = { actuels: { acces: 'acces-lu', renouvellement: 'renouv-lu' } };
const mockPush = { desinscrireDesNotifications: jest.fn(() => new Promise(() => {})) };

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/config', () => ({ origine: () => 'https://ecole-a.exemple.org', apiPlanner: () => 'https://ecole-a.exemple.org/api' }));
jest.mock('../src/apercu/dossier', () => ({ definirTitulaire: jest.fn(), restaurerTitulaire: jest.fn(async () => null), viderApercu: jest.fn() }));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) { super(message); this.statut = statut; this.code = code; }
  }
  return {
    ErreurApi,
    chargerJetons: jest.fn(async () => mockJetons.actuels),
    definirJetons: jest.fn(async (nouveaux) => { mockJetons.actuels = nouveaux; }),
    definirSurSessionPerdue: () => {},
    jetonsCourants: () => mockJetons.actuels,
    planner: jest.fn((chemin) => {
      if (chemin === '/auth/me') return Promise.resolve({ user: { id_user: 7, role: 'etudiant' } });
      if (chemin === '/auth/logout') return new Promise(() => {});
      return Promise.resolve({});
    }),
  };
});
jest.mock('../src/documents/fichiers', () => ({ viderCopiesDocuments: jest.fn() }));
jest.mock('../src/push', () => mockPush);
jest.mock('../src/refus/phrase', () => ({ lireRefus: () => null }));

const { planner } = require('../src/api/client');

const monterSession = async () => {
  const { AuthProvider, useAuth } = require('../src/auth/AuthContext');
  const vue = {};
  const Sonde = () => { Object.assign(vue, useAuth()); return null; };
  await act(async () => { create(<AuthProvider><Sonde /></AuthProvider>); });
  return vue;
};

beforeEach(() => {
  jest.clearAllMocks();
  mockJetons.actuels = { acces: 'acces-lu', renouvellement: 'renouv-lu' };
});

test('serveur muet : l’état passe à déconnecté sans attendre, et le logout part avec le jeton lu avant l’effacement', async () => {
  const vue = await monterSession();
  expect(vue.etat).toBe('connecte');

  let fini = false;
  await act(async () => {
    await Promise.race([
      vue.deconnexion().then(() => { fini = true; }),
      new Promise((_, rejeter) => setTimeout(() => rejeter(new Error('la déconnexion a attendu le serveur')), 400)),
    ]);
  });

  expect(fini).toBe(true);
  expect(vue.etat).toBe('deconnecte');
  expect(mockJetons.actuels).toBeNull();
  expect(planner).toHaveBeenCalledWith('/auth/logout', expect.objectContaining({
    method: 'POST',
    body: { refresh_token: 'renouv-lu' },
    jetons: expect.objectContaining({ renouvellement: 'renouv-lu' }),
    delaiMs: 5000,
  }));
  expect(mockPush.desinscrireDesNotifications).toHaveBeenCalledWith(expect.objectContaining({
    jetons: expect.objectContaining({ renouvellement: 'renouv-lu' }),
    delaiMs: 5000,
  }));
});
