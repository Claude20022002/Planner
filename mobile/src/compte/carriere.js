// Rôle : CV (PDF) et profil LinkedIn gardés sur le téléphone, un par étudiant. Rien n'est envoyé.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Linking } from 'react-native';
import { premiersOctets } from '../apercu/octets';
import { controlerEnvoi, TYPES_CV } from '../apercu/signatures';
import { effacerCopie } from '../fichiers/copies';

/** Au-delà, le PDF n'est pas gardé. */
export const TAILLE_MAX_CV = 5 * 1024 * 1024;

const cleDe = (prefixe, idUser) => (idUser == null || idUser === '' ? null : `${prefixe}.${idUser}`);
const cleCv = (idUser) => cleDe('compte.cv', idUser);
const cleLinkedin = (idUser) => cleDe('compte.linkedin', idUser);

const dossierCompte = () => {
  const dossier = new Directory(Paths.document, 'compte');
  if (!dossier.exists) dossier.create({ intermediates: true });
  return dossier;
};

/** PDF annoncé par son type ou par son nom. */
export const estPdf = (fichier) => {
  const type = String(fichier?.mimeType ?? '').toLowerCase();
  const nom = String(fichier?.name ?? '').toLowerCase();
  return type === 'application/pdf' || nom.endsWith('.pdf');
};

/** Vrai seulement au-delà de 5 Mo. Une taille inconnue ne se tranche pas ici. */
export const depasseCinqMo = (octets) => typeof octets === 'number' && octets > TAILLE_MAX_CV;

/**
 * Adresse acceptée : en https, sur linkedin.com ou l'un de ses sous-domaines (ma.linkedin.com).
 * @returns {string | null}
 */
export const validerLinkedin = (adresse) => {
  const texte = String(adresse ?? '').trim();
  return /^https:\/\/([a-z0-9-]+\.)*linkedin\.com\//i.test(texte) ? texte : null;
};

const lireJson = async (cle) => {
  if (!cle) return null;
  try {
    const brut = await AsyncStorage.getItem(cle);
    return brut ? JSON.parse(brut) : null;
  } catch {
    return null;
  }
};

const oublierFichier = (uri) => {
  if (!uri) return;
  try {
    const fichier = new File(uri);
    if (fichier.exists) fichier.delete();
  } catch {
    // déjà absent
  }
};

/** Fiche { uri, nom, ajouteLe } de cet étudiant, ou null. Un fichier disparu est oublié. */
export const lireCv = async (idUser) => {
  const cle = cleCv(idUser);
  const fiche = await lireJson(cle);
  if (!fiche?.uri || !fiche.nom) return null;
  try {
    if (!new File(fiche.uri).exists) {
      await AsyncStorage.removeItem(cle);
      return null;
    }
    return fiche;
  } catch {
    return null;
  }
};

/** Contrôle le PDF choisi, puis le copie dans les documents du téléphone, avec son nom et la date. */
const garderCv = async (idUser, cle, choisi) => {
  if (depasseCinqMo(choisi.size)) return { ok: false, raison: 'trop-gros' };
  let entete;
  try {
    entete = await premiersOctets(choisi.uri);
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (!controlerEnvoi(entete, TYPES_CV).ok) return { ok: false, raison: 'pas-pdf' };
  const destination = new File(dossierCompte(), `cv-${idUser}.pdf`);
  try {
    if (destination.exists) destination.delete();
    await new File(choisi.uri).copy(destination);
    if (choisi.size == null && depasseCinqMo(destination.size)) {
      oublierFichier(destination.uri);
      return { ok: false, raison: 'trop-gros' };
    }
    const fiche = {
      uri: destination.uri,
      nom: choisi.name || `cv-${idUser}.pdf`,
      ajouteLe: new Date().toISOString(),
    };
    await AsyncStorage.setItem(cle, JSON.stringify(fiche));
    return { ok: true, fiche };
  } catch {
    oublierFichier(destination.uri);
    return { ok: false, raison: 'echec' };
  }
};

/**
 * Choisit un PDF et le garde. Un fichier trop lourd ou qui n'est pas un PDF n'est pas gardé ; la copie
 * du sélecteur est effacée dans tous les cas.
 */
export const ajouterCv = async (idUser) => {
  const cle = cleCv(idUser);
  if (!cle) return { ok: false, raison: 'sans-compte' };
  let resultat;
  try {
    resultat = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (resultat?.canceled || !resultat?.assets?.[0]) return { ok: false, raison: 'annule' };
  try {
    return await garderCv(idUser, cle, resultat.assets[0]);
  } finally {
    effacerCopie(resultat.assets[0].uri);
  }
};

/** Retire le CV de cet étudiant. Le CV d'un autre compte reste. */
export const retirerCv = async (idUser) => {
  const cle = cleCv(idUser);
  if (!cle) return;
  const fiche = await lireJson(cle);
  oublierFichier(fiche?.uri);
  await AsyncStorage.removeItem(cle);
};

/** Aperçu du système (iPhone) ou choix de l'application (Android). */
export const ouvrirCv = (fiche) => Sharing.shareAsync(fiche.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });

/** Adresse retenue, ou null. Une adresse qui ne convient plus est oubliée. */
export const lireLinkedin = async (idUser) => {
  const cle = cleLinkedin(idUser);
  if (!cle) return null;
  const adresse = await AsyncStorage.getItem(cle);
  const valide = validerLinkedin(adresse);
  if (adresse && !valide) await AsyncStorage.removeItem(cle);
  return valide;
};

/** Garde l'adresse si `validerLinkedin` l'accepte. */
export const enregistrerLinkedin = async (idUser, adresse) => {
  const cle = cleLinkedin(idUser);
  if (!cle) return { ok: false, raison: 'sans-compte' };
  const valide = validerLinkedin(adresse);
  if (!valide) return { ok: false, raison: 'invalide' };
  await AsyncStorage.setItem(cle, valide);
  return { ok: true, adresse: valide };
};

export const retirerLinkedin = async (idUser) => {
  const cle = cleLinkedin(idUser);
  if (cle) await AsyncStorage.removeItem(cle);
};

/** Déconnexion : le dossier des CV et toutes les clés CV et LinkedIn, de tous les comptes. */
export const oublierCarriere = async () => {
  try {
    const dossier = new Directory(Paths.document, 'compte');
    if (dossier.exists) dossier.delete();
  } catch {
    // déjà absent
  }
  try {
    const cles = await AsyncStorage.getAllKeys();
    const aRetirer = (cles ?? []).filter((cle) => cle.startsWith('compte.cv.') || cle.startsWith('compte.linkedin.'));
    if (aRetirer.length) await AsyncStorage.multiRemove(aRetirer);
  } catch {
    // le stockage est déjà vide
  }
};

/** Ouvre le profil dans le navigateur du téléphone. */
export const ouvrirLinkedin = (adresse) => Linking.openURL(adresse);
