import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { reduirePhoto } from '../stage/photo';
import { TAILLE_MAX_OCTETS } from './regles';

/**
 * Choix du fichier d'un justificatif (VSC-03a, lot 2) : une photo prise, une photo de la galerie (réduite
 * sur le téléphone, jamais plus de 2 Mo) ou un PDF. Rend { uri, type, octets } ou null si l'étudiant annule.
 * Aucun nom de fichier n'est lu ni gardé. Une copie dans le cache de l'application est un exemplaire de plus
 * d'un document qui peut être médical : elle est effacée dès l'envoi, l'abandon ou la fermeture de l'écran.
 */

/** Erreurs que l'écran sait dire. */
export class ChoixRefuse extends Error {
  constructor(cle) {
    super(cle);
    this.cle = cle;
  }
}

/** Efface une copie du cache. Jamais un fichier hors du cache de l'application (la photothèque de l'étudiant est intacte). */
export const effacerCopie = (uri) => {
  try {
    if (typeof uri !== 'string' || !uri.startsWith(Paths.cache.uri)) return;
    const fichier = new File(uri);
    if (fichier.exists) fichier.delete();
  } catch {
    // Le cache est vidé par le système : rien de plus à faire
  }
};

const reduireEtNettoyer = async (asset) => {
  try {
    const { uri, octets } = await reduirePhoto(asset);
    return { uri, type: 'image/jpeg', octets };
  } finally {
    effacerCopie(asset.uri);
  }
};

/** Prend une photo avec l'appareil ; l'autorisation se demande ici, au moment du geste. */
export const prendrePhoto = async () => {
  const autorisation = await ImagePicker.requestCameraPermissionsAsync();
  if (!autorisation.granted) throw new ChoixRefuse('appareilRefuse');
  const choix = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1, exif: false });
  if (choix.canceled || !choix.assets?.length) return null;
  return reduireEtNettoyer(choix.assets[0]);
};

/** Choisit une photo dans la galerie (une seule). */
export const choisirPhoto = async () => {
  const choix = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, quality: 1, exif: false });
  if (choix.canceled || !choix.assets?.length) return null;
  return reduireEtNettoyer(choix.assets[0]);
};

/** Choisit un PDF ; plus de 5 Mo est refusé ici, avant tout envoi. */
export const choisirPdf = async () => {
  const choix = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false });
  if (choix.canceled || !choix.assets?.length) return null;
  const { uri, size } = choix.assets[0];
  if (!size) {
    effacerCopie(uri);
    throw new ChoixRefuse('vide');
  }
  if (size > TAILLE_MAX_OCTETS) {
    effacerCopie(uri);
    throw new ChoixRefuse('tropLourd');
  }
  return { uri, type: 'application/pdf', octets: size };
};
