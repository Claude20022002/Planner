// Rôle : la photo de profil reste sur le téléphone, une par étudiant. Le sélecteur et les fichiers sont simulés.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { choisirPhoto, initialesDe, lirePhoto, retirerPhoto } from '../src/compte/photo';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

jest.mock('expo-file-system', () => {
  const fichiers = new Map();
  const dossiers = new Set();
  const joindre = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
  class Directory {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return dossiers.has(this.uri); }
    create() { dossiers.add(this.uri); }
  }
  class File {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return fichiers.has(this.uri); }
    get size() { return fichiers.get(this.uri)?.size ?? 0; }
    delete() { fichiers.delete(this.uri); }
    async copy(dest) { fichiers.set(dest.uri, { size: fichiers.get(this.uri)?.size ?? 1200 }); }
  }
  return { Directory, File, Paths: { document: { uri: 'file:///documents' } }, __fichiers: fichiers, __dossiers: dossiers };
});

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const autoriser = (resultat) => {
  ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
  ImagePicker.launchImageLibraryAsync.mockResolvedValue(resultat);
};

beforeEach(async () => {
  FileSystem.__fichiers.clear();
  FileSystem.__dossiers.clear();
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('sans photo enregistrée, rien à montrer', async () => {
  await expect(lirePhoto(7)).resolves.toBeNull();
});

test('les initiales prennent la première lettre du prénom et du nom', () => {
  expect(initialesDe('Amira', 'Benali')).toBe('AB');
  expect(initialesDe('émile', 'zola')).toBe('ÉZ');
  expect(initialesDe('', null)).toBe('');
});

test('une permission refusée n’ouvre pas la galerie et ne garde rien', async () => {
  ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false });
  await expect(choisirPhoto(7)).resolves.toEqual({ ok: false, raison: 'permission' });
  expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
  await expect(lirePhoto(7)).resolves.toBeNull();
});

test('annuler le choix ne garde rien', async () => {
  autoriser({ canceled: true, assets: [] });
  await expect(choisirPhoto(7)).resolves.toEqual({ ok: false, raison: 'annule' });
  await expect(AsyncStorage.getItem('compte.photo.7')).resolves.toBeNull();
});

test('la galerie est ouverte en carré, qualité 0,6, et la copie reste pour cet étudiant', async () => {
  autoriser({ canceled: false, assets: [{ uri: 'file:///cache/choix.jpg' }] });
  const resultat = await choisirPhoto(7);
  expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.6,
  });
  expect(resultat.ok).toBe(true);
  expect(resultat.uri).toBe('file:///documents/compte-photos/7.jpg');
  await expect(lirePhoto(7)).resolves.toBe(resultat.uri);
  await expect(lirePhoto(8)).resolves.toBeNull();
  expect(new FileSystem.File(resultat.uri).exists).toBe(true);
});

test('retirer la photo efface le fichier de cet étudiant et laisse celui d’un autre', async () => {
  autoriser({ canceled: false, assets: [{ uri: 'file:///cache/choix.jpg' }] });
  const a = await choisirPhoto(7);
  const b = await choisirPhoto(8);
  await retirerPhoto(7);
  await expect(lirePhoto(7)).resolves.toBeNull();
  await expect(lirePhoto(8)).resolves.toBe(b.uri);
  expect(new FileSystem.File(a.uri).exists).toBe(false);
  expect(new FileSystem.File(b.uri).exists).toBe(true);
});

test('un chemin enregistré dont le fichier a disparu est oublié', async () => {
  await AsyncStorage.setItem('compte.photo.7', 'file:///documents/compte-photos/7.jpg');
  await expect(lirePhoto(7)).resolves.toBeNull();
  await expect(AsyncStorage.getItem('compte.photo.7')).resolves.toBeNull();
});

test('sans compte, la galerie ne s’ouvre pas', async () => {
  await expect(choisirPhoto(null)).resolves.toEqual({ ok: false, raison: 'sans-compte' });
  expect(ImagePicker.requestMediaLibraryPermissionsAsync).not.toHaveBeenCalled();
});
