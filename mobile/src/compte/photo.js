// Rôle : photo de profil gardée sur le téléphone, une par étudiant. Rien n'est envoyé au serveur.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { effacerCopie } from '../fichiers/copies';

const clePhoto = (idUser) => (idUser == null || idUser === '' ? null : `compte.photo.${idUser}`);

const dossierPhotos = () => {
  const dossier = new Directory(Paths.document, 'compte-photos');
  if (!dossier.exists) dossier.create({ intermediates: true });
  return dossier;
};

/** Première lettre du prénom et du nom, en capitales. */
export const initialesDe = (prenom, nom) => [prenom, nom]
  .map((partie) => String(partie ?? '').trim())
  .filter(Boolean)
  .map((partie) => [...partie][0])
  .join('')
  .toLocaleUpperCase('fr');

/** Chemin local de la photo de cet étudiant, ou null. Un fichier disparu est oublié. */
export const lirePhoto = async (idUser) => {
  const cle = clePhoto(idUser);
  if (!cle) return null;
  const uri = await AsyncStorage.getItem(cle);
  if (!uri) return null;
  try {
    const fichier = new File(uri);
    if (!fichier.exists) {
      await AsyncStorage.removeItem(cle);
      return null;
    }
    return uri;
  } catch {
    return null;
  }
};

/**
 * Galerie seulement, recadrage carré. La copie reste dans les documents du téléphone.
 * @returns {Promise<{ ok: true, uri: string } | { ok: false, raison: 'permission' | 'annule' | 'echec' | 'sans-compte' }>}
 */
export const choisirPhoto = async (idUser) => {
  const cle = clePhoto(idUser);
  if (!cle) return { ok: false, raison: 'sans-compte' };
  let permission;
  try {
    permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  } catch {
    return { ok: false, raison: 'permission' };
  }
  if (!permission?.granted) return { ok: false, raison: 'permission' };
  let resultat;
  try {
    resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (resultat?.canceled || !resultat?.assets?.[0]?.uri) return { ok: false, raison: 'annule' };
  try {
    const source = new File(resultat.assets[0].uri);
    const destination = new File(dossierPhotos(), `${idUser}.jpg`);
    if (destination.exists) destination.delete();
    await source.copy(destination);
    await AsyncStorage.setItem(cle, destination.uri);
    return { ok: true, uri: destination.uri };
  } catch {
    return { ok: false, raison: 'echec' };
  } finally {
    effacerCopie(resultat.assets[0].uri);
  }
};

/** Retire la photo de cet étudiant. Celle d'un autre compte, sur une autre clé, n'est pas touchée. */
export const retirerPhoto = async (idUser) => {
  const cle = clePhoto(idUser);
  if (!cle) return;
  const uri = await AsyncStorage.getItem(cle);
  if (uri) {
    try {
      const fichier = new File(uri);
      if (fichier.exists) fichier.delete();
    } catch {
      // le fichier est déjà parti
    }
  }
  await AsyncStorage.removeItem(cle);
};

/** Déconnexion : le dossier des photos et toutes les clés photo, de tous les comptes. */
export const oublierPhotos = async () => {
  try {
    const dossier = new Directory(Paths.document, 'compte-photos');
    if (dossier.exists) dossier.delete();
  } catch {
    // déjà absent
  }
  try {
    const cles = await AsyncStorage.getAllKeys();
    const aRetirer = (cles ?? []).filter((cle) => cle.startsWith('compte.photo.'));
    if (aRetirer.length) await AsyncStorage.multiRemove(aRetirer);
  } catch {
    // le stockage est déjà vide
  }
};
