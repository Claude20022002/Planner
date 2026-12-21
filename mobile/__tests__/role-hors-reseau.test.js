// Rôle : MOB-02, corrections du 17 déc. : le rôle de l'enseignant survit à un démarrage à froid hors réseau, et son accueil ne lit pas les routes de l'étudiant.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockSession = { me: null };
const mockQuitter = jest.fn(async () => {});
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/appel/horsLigne/file', () => ({ quitter: (...args) => mockQuitter(...args) }));
jest.mock('../src/config', () => ({ origine: () => 'https://ecole-a.exemple.org', apiPlanner: () => 'https://ecole-a.exemple.org/api' }));
jest.mock('../src/apercu/dossier', () => ({ definirTitulaire: jest.fn(), restaurerTitulaire: jest.fn(async () => null), viderApercu: jest.fn() }));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) { super(message); this.statut = statut; this.code = code; }
  }
  return {
    ErreurApi,
    chargerJetons: jest.fn(async () => ({ acces: 'a', renouvellement: 'r' })),
    definirJetons: jest.fn(async () => {}),
    definirSurSessionPerdue: () => {},
    jetonsCourants: () => ({ renouvellement: 'r' }),
    planner: jest.fn(async (chemin) => (chemin === '/auth/me' ? mockSession.me() : {})),
  };
});
jest.mock('../src/documents/fichiers', () => ({ viderCopiesDocuments: jest.fn() }));
jest.mock('../src/push', () => ({ desinscrireDesNotifications: jest.fn(async () => {}), inscrireSiAutorise: jest.fn(async () => {}) }));
jest.mock('../src/refus/phrase', () => ({ lireRefus: () => null }));
jest.mock('../src/etudes/examens', () => ({ chargerExamens: jest.fn(async () => ({ aVenir: [] })) }));
jest.mock('../src/api/donnees', () => ({ chargerAnnonces: jest.fn(async () => ({ annonces: [] })) }));
jest.mock('../src/hooks/useRafraichissement', () => () => {});

const { ErreurApi, planner } = require('../src/api/client');
const { lireCache, viderCache } = require('../src/cache');

const monterSession = async () => {
  const { AuthProvider, useAuth } = require('../src/auth/AuthContext');
  const vue = {};
  const Sonde = () => { Object.assign(vue, useAuth()); return null; };
  await act(async () => { create(<AuthProvider><Sonde /></AuthProvider>); });
  return vue;
};

beforeEach(async () => {
  jest.clearAllMocks();
  await viderCache();
});

describe('rôle de la session', () => {
  test('connecté : le rôle du compte, gardé pour un démarrage sans réseau', async () => {
    mockSession.me = async () => ({
      user: { id_user: 7, role: 'enseignant', prenom: 'Ada', access_token: 'jeton-secret', refresh_token: 'renouvellement-secret' },
    });
    const vue = await monterSession();
    expect(vue.etat).toBe('connecte');
    expect(vue.role).toBe('enseignant');
    expect(vue.compte).toBe(7);
    expect((await lireCache('role')).donnees).toBe('enseignant');
    const compte = await lireCache('compte');
    expect(compte.donnees).toEqual({ id_user: 7, role: 'enseignant', etat: 'connecte' });
    expect(JSON.stringify(compte)).not.toMatch(/jeton-secret|renouvellement-secret|Ada/);
  });

  test('démarrage à froid hors réseau : l’enseignant reste enseignant', async () => {
    mockSession.me = async () => ({ user: { id_user: 7, role: 'enseignant' } });
    await monterSession();
    mockSession.me = async () => { throw new ErreurApi(0, 'réseau', 'RESEAU'); };
    const vue = await monterSession();
    expect(vue.etat).toBe('connecte');
    expect(vue.utilisateur).toBeNull();
    expect(vue.role).toBe('enseignant');
    expect(vue.compte).toBe(7);
  });

  test('démarrage hors réseau : l’état gardé du compte est restauré', async () => {
    mockSession.me = async () => ({ user: { id_user: 9, role: 'etudiant', must_change_password: true } });
    await monterSession();
    mockSession.me = async () => { throw new ErreurApi(0, 'réseau', 'RESEAU'); };
    const vue = await monterSession();
    expect(vue.etat).toBe('motDePasseAChanger');
    expect(vue.compte).toBe(9);
    expect(vue.role).toBe('etudiant');
  });

  test('la déconnexion oublie le rôle et le compte gardés, et purge le coffre du compte', async () => {
    mockSession.me = async () => ({ user: { id_user: 7, role: 'enseignant' } });
    const vue = await monterSession();
    await act(async () => { await vue.deconnexion(); });
    expect(vue.role).toBeNull();
    expect(vue.compte).toBeNull();
    expect(mockQuitter).toHaveBeenCalledWith(7);
    expect(await lireCache('role')).toBeNull();
    expect(await lireCache('compte')).toBeNull();
  });

  test('la déconnexion hors réseau purge le coffre avec l’identifiant gardé', async () => {
    mockSession.me = async () => ({ user: { id_user: 7, role: 'enseignant' } });
    await monterSession();
    mockSession.me = async () => { throw new ErreurApi(0, 'réseau', 'RESEAU'); };
    const vue = await monterSession();
    expect(vue.utilisateur).toBeNull();
    await act(async () => { await vue.deconnexion(); });
    expect(mockQuitter).toHaveBeenCalledWith(7);
    expect(vue.etat).toBe('deconnecte');
  });

  test('hors réseau sans rôle gardé : aucun rôle, la barre retombe sur l’étudiant', async () => {
    mockSession.me = async () => { throw new ErreurApi(0, 'réseau', 'RESEAU'); };
    const vue = await monterSession();
    expect(vue.role).toBeNull();
    expect(vue.compte).toBeNull();
  });
});

describe('ce qui arrive bientôt, selon le rôle', () => {
  const monterAVenir = async (options) => {
    const useAVenir = require('../src/accueil/useAVenir').default;
    const vue = {};
    const Sonde = () => { Object.assign(vue, useAVenir(options)); return null; };
    await act(async () => { create(<Sonde />); });
    return vue;
  };

  test('l’enseignant : aucune route de l’étudiant appelée, rien écrit sur le téléphone', async () => {
    const vue = await monterAVenir({ actif: false });
    await act(async () => { await vue.charger(); });
    expect(planner).not.toHaveBeenCalled();
    expect(require('../src/etudes/examens').chargerExamens).not.toHaveBeenCalled();
    expect(require('../src/api/donnees').chargerAnnonces).not.toHaveBeenCalled();
    expect(await lireCache('aVenir')).toBeNull();
    expect(vue).toMatchObject({ evenements: [], examens: [], annonces: [] });
  });

  test('l’étudiant : les trois sources sont lues, comme avant', async () => {
    await monterAVenir();
    expect(planner).toHaveBeenCalledWith(expect.stringMatching(/^\/emplois-du-temps\/moi\?/));
    expect(require('../src/etudes/examens').chargerExamens).toHaveBeenCalled();
  });
});
