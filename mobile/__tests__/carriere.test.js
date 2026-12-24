// Rôle : CV et LinkedIn du Compte restent sur le téléphone, un par étudiant. Sélecteur, fichiers et partage simulés.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Linking } from 'react-native';
import {
  TAILLE_MAX_CV,
  ajouterCv,
  depasseCinqMo,
  enregistrerLinkedin,
  estPdf,
  lireCv,
  lireLinkedin,
  ouvrirCv,
  ouvrirLinkedin,
  retirerCv,
  retirerLinkedin,
  validerLinkedin,
} from '../src/compte/carriere';
import { textesCompte } from '../src/compte/textes';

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
    slice(debut, fin) {
      const octets = fichiers.get(this.uri)?.octets ?? new Uint8Array();
      const vue = octets.slice(debut ?? 0, fin ?? octets.length);
      return { arrayBuffer: async () => vue.buffer };
    }
    async copy(dest) {
      const source = fichiers.get(this.uri);
      fichiers.set(dest.uri, { size: source?.size ?? 1000, octets: source?.octets });
    }
  }
  return {
    Directory,
    File,
    Paths: { document: { uri: 'file:///documents' } },
    __fichiers: fichiers,
    __dossiers: dossiers,
    __poser: (uri, size, octets) => fichiers.set(uri, { size, octets: octets ?? new Uint8Array() }),
  };
});

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => {}) }));

const ENTETE_PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);

const choisir = (asset, octets = ENTETE_PDF) => {
  DocumentPicker.getDocumentAsync.mockResolvedValue({ canceled: false, assets: [asset] });
  const deja = FileSystem.__fichiers.get(asset.uri);
  FileSystem.__poser(asset.uri, asset.size ?? deja?.size ?? 12000, octets);
};

const pdf = (extra = {}) => ({ uri: 'file:///cache/cv.pdf', name: 'cv-amira.pdf', mimeType: 'application/pdf', size: 12000, ...extra });

beforeEach(async () => {
  FileSystem.__fichiers.clear();
  FileSystem.__dossiers.clear();
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
});

test('un PDF de 5 Mo pile est accepté, un octet de plus ne l’est pas', () => {
  expect(depasseCinqMo(TAILLE_MAX_CV)).toBe(false);
  expect(depasseCinqMo(TAILLE_MAX_CV + 1)).toBe(true);
  expect(depasseCinqMo(undefined)).toBe(false);
  expect(estPdf({ mimeType: 'application/pdf', name: 'a.bin' })).toBe(true);
  expect(estPdf({ mimeType: 'application/octet-stream', name: 'CV.PDF' })).toBe(true);
  expect(estPdf({ mimeType: 'application/msword', name: 'lettre.docx' })).toBe(false);
});

test('le sélecteur demande un PDF copié dans le cache', async () => {
  choisir(pdf());
  await ajouterCv(7);
  expect(DocumentPicker.getDocumentAsync).toHaveBeenCalledWith({ type: 'application/pdf', copyToCacheDirectory: true });
});

test('le CV est copié, avec son nom et sa date, pour cet étudiant seulement', async () => {
  choisir(pdf());
  const resultat = await ajouterCv(7);
  expect(resultat.ok).toBe(true);
  expect(resultat.fiche.nom).toBe('cv-amira.pdf');
  expect(resultat.fiche.uri).toBe('file:///documents/compte/cv-7.pdf');
  expect(resultat.fiche.ajouteLe).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  await expect(lireCv(7)).resolves.toEqual(resultat.fiche);
  await expect(lireCv(8)).resolves.toBeNull();
});

test('un fichier qui n’est pas un PDF n’est pas gardé', async () => {
  choisir({ uri: 'file:///cache/note.txt', name: 'note.txt', mimeType: 'text/plain', size: 20 }, new Uint8Array([0x68, 0x69]));
  await expect(ajouterCv(7)).resolves.toEqual({ ok: false, raison: 'pas-pdf' });
  await expect(lireCv(7)).resolves.toBeNull();
  expect(new FileSystem.File('file:///documents/compte/cv-7.pdf').exists).toBe(false);
});

test('un fichier nommé PDF dont les octets ne commencent pas par %PDF n’est pas gardé', async () => {
  choisir(pdf({ name: 'piege.pdf', mimeType: 'application/pdf' }), new Uint8Array([0x4d, 0x5a, 0x90, 0x00]));
  await expect(ajouterCv(7)).resolves.toEqual({ ok: false, raison: 'pas-pdf' });
  await expect(lireCv(7)).resolves.toBeNull();
});

test('un PDF de plus de 5 Mo n’est pas gardé', async () => {
  choisir(pdf({ size: TAILLE_MAX_CV + 1 }));
  await expect(ajouterCv(7)).resolves.toEqual({ ok: false, raison: 'trop-gros' });
  await expect(AsyncStorage.getItem('compte.cv.7')).resolves.toBeNull();
  expect(new FileSystem.File('file:///documents/compte/cv-7.pdf').exists).toBe(false);
});

test('une taille inconnue se mesure après la copie, et un fichier trop lourd est effacé', async () => {
  FileSystem.__poser('file:///cache/gros.pdf', TAILLE_MAX_CV + 50, ENTETE_PDF);
  choisir(pdf({ uri: 'file:///cache/gros.pdf', size: undefined }));
  await expect(ajouterCv(7)).resolves.toEqual({ ok: false, raison: 'trop-gros' });
  expect(new FileSystem.File('file:///documents/compte/cv-7.pdf').exists).toBe(false);
  await expect(lireCv(7)).resolves.toBeNull();
});

test('ouvrir le CV le partage comme un PDF', async () => {
  const fiche = { uri: 'file:///documents/compte/cv-7.pdf', nom: 'cv.pdf' };
  await ouvrirCv(fiche);
  expect(Sharing.shareAsync).toHaveBeenCalledWith(fiche.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
});

test('retirer le CV efface le fichier de cet étudiant et laisse celui d’un autre', async () => {
  choisir(pdf());
  await ajouterCv(7);
  await ajouterCv(8);
  await retirerCv(7);
  await expect(lireCv(7)).resolves.toBeNull();
  await expect(lireCv(8)).resolves.toMatchObject({ nom: 'cv-amira.pdf' });
  expect(new FileSystem.File('file:///documents/compte/cv-7.pdf').exists).toBe(false);
  expect(new FileSystem.File('file:///documents/compte/cv-8.pdf').exists).toBe(true);
});

test('un CV dont le fichier a disparu est oublié', async () => {
  await AsyncStorage.setItem('compte.cv.7', JSON.stringify({ uri: 'file:///documents/compte/cv-7.pdf', nom: 'cv.pdf', ajouteLe: '2026-12-09T00:00:00.000Z' }));
  await expect(lireCv(7)).resolves.toBeNull();
  await expect(AsyncStorage.getItem('compte.cv.7')).resolves.toBeNull();
});

test('LinkedIn accepte une adresse https qui contient linkedin.com/', () => {
  expect(validerLinkedin('  https://www.linkedin.com/in/amira  ')).toBe('https://www.linkedin.com/in/amira');
  expect(validerLinkedin('https://linkedin.com/in/amira')).toBe('https://linkedin.com/in/amira');
  expect(validerLinkedin('http://www.linkedin.com/in/amira')).toBeNull();
  expect(validerLinkedin('https://www.linkedin.com')).toBeNull();
  expect(validerLinkedin('https://example.com/profil')).toBeNull();
  expect(validerLinkedin('')).toBeNull();
});

test('une adresse invalide n’est pas gardée', async () => {
  await expect(enregistrerLinkedin(7, 'http://linkedin.com/in/a')).resolves.toEqual({ ok: false, raison: 'invalide' });
  await expect(lireLinkedin(7)).resolves.toBeNull();
});

test('le profil LinkedIn est gardé par étudiant, modifié, ouvert, puis retiré', async () => {
  const garde = await enregistrerLinkedin(7, 'https://www.linkedin.com/in/amira');
  expect(garde.ok).toBe(true);
  await enregistrerLinkedin(8, 'https://www.linkedin.com/in/yanis');
  await expect(lireLinkedin(7)).resolves.toBe('https://www.linkedin.com/in/amira');
  await enregistrerLinkedin(7, 'https://www.linkedin.com/in/amira-benali');
  await expect(lireLinkedin(7)).resolves.toBe('https://www.linkedin.com/in/amira-benali');
  await ouvrirLinkedin('https://www.linkedin.com/in/amira-benali');
  expect(Linking.openURL).toHaveBeenCalledWith('https://www.linkedin.com/in/amira-benali');
  await retirerLinkedin(7);
  await expect(lireLinkedin(7)).resolves.toBeNull();
  await expect(lireLinkedin(8)).resolves.toBe('https://www.linkedin.com/in/yanis');
});

test('le groupe Carrière n’ajoute pas les offres de stage, déjà dans Ressources', () => {
  const fs = require('fs');
  const path = require('path');
  const groupe = fs.readFileSync(path.join(__dirname, '..', 'src', 'compte', 'GroupeCarriere.jsx'), 'utf8');
  const compte = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', '(onglets)', 'compte.jsx'), 'utf8');
  expect(compte).toMatch(/GroupeCarriere/);
  expect(groupe).not.toMatch(/Offres de stage|\/stage\/offres|\/stage\/moi/);
  const stage = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'stage', 'index.jsx'), 'utf8');
  expect(stage).toMatch(/\/stage\/moi/);
  expect(textesCompte('fr').ajouterCv).toBe('Ajouter mon CV (PDF)');
  expect(textesCompte('fr').ajouterLinkedin).toBe('Ajouter mon profil LinkedIn');
  expect(textesCompte('en').ajouterCv).not.toBe(textesCompte('fr').ajouterCv);
  expect(`${textesCompte('fr').cvPasPdf} ${textesCompte('fr').linkedinInvalide}`).not.toMatch(/ · /);
});
