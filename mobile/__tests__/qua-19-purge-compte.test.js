// Rôle : QUA-19, à la déconnexion le CV, la photo et LinkedIn du compte ne restent pas sur le téléphone.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockFichiers = new Map();

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/config', () => ({ origine: () => 'https://ecole-a.exemple.org', apiPlanner: () => 'https://ecole-a.exemple.org/api' }));
jest.mock('../src/apercu/dossier', () => ({ definirTitulaire: jest.fn(), restaurerTitulaire: jest.fn(async () => null), viderApercu: jest.fn() }));
jest.mock('../src/documents/fichiers', () => ({ viderCopiesDocuments: jest.fn() }));
jest.mock('../src/push', () => ({ desinscrireDesNotifications: jest.fn(async () => {}), inscrireSiAutorise: jest.fn(async () => {}) }));
jest.mock('../src/refus/phrase', () => ({ lireRefus: () => null }));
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
    planner: jest.fn(async (chemin) => (chemin === '/auth/me' ? { user: { id_user: 7, role: 'etudiant' } } : {})),
  };
});
jest.mock('expo-file-system', () => {
  const joindre = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
  class Directory {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return [...mockFichiers.keys()].some((u) => u === this.uri || u.startsWith(`${this.uri}/`)); }
    create() {}
    delete() {
      for (const u of [...mockFichiers.keys()]) if (u === this.uri || u.startsWith(`${this.uri}/`)) mockFichiers.delete(u);
    }
  }
  class File {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return mockFichiers.has(this.uri); }
    delete() { mockFichiers.delete(this.uri); }
  }
  return { Directory, File, Paths: { document: { uri: 'file:///documents' }, cache: { uri: 'file:///cache' } } };
});
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn() }));
jest.mock('expo-image-picker', () => ({ requestMediaLibraryPermissionsAsync: jest.fn(), launchImageLibraryAsync: jest.fn() }));

global.IS_REACT_ACT_ENVIRONMENT = true;

test('après déconnexion : CV, photo et LinkedIn sont absents', async () => {
  const AsyncStorage = require('@react-native-async-storage/async-storage');
  await AsyncStorage.clear();
  mockFichiers.set('file:///documents/compte/cv-7.pdf', { size: 8 });
  mockFichiers.set('file:///documents/compte-photos/7.jpg', { size: 8 });
  mockFichiers.set('file:///cache/DocumentPicker/choisi.pdf', { size: 8 });
  await AsyncStorage.setItem('compte.cv.7', JSON.stringify({ uri: 'file:///documents/compte/cv-7.pdf', nom: 'cv.pdf', ajouteLe: '2099-01-01' }));
  await AsyncStorage.setItem('compte.photo.7', 'file:///documents/compte-photos/7.jpg');
  await AsyncStorage.setItem('compte.linkedin.7', 'https://www.linkedin.com/in/exemple');

  const { AuthProvider, useAuth } = require('../src/auth/AuthContext');
  const vue = {};
  const Sonde = () => { Object.assign(vue, useAuth()); return null; };
  await act(async () => { create(React.createElement(AuthProvider, null, React.createElement(Sonde))); });
  await act(async () => { await vue.deconnexion(); });

  const { lireCv, lireLinkedin } = require('../src/compte/carriere');
  const { lirePhoto } = require('../src/compte/photo');
  await expect(lireCv(7)).resolves.toBeNull();
  await expect(lirePhoto(7)).resolves.toBeNull();
  await expect(lireLinkedin(7)).resolves.toBeNull();
  expect(mockFichiers.has('file:///documents/compte/cv-7.pdf')).toBe(false);
  expect(await AsyncStorage.getItem('compte.linkedin.7')).toBeNull();
  expect(mockFichiers.has('file:///cache/DocumentPicker/choisi.pdf')).toBe(false);
});
