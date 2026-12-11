// Rôle : prise de vue, galerie ou PDF, puis effacement de la copie locale. Aucune file.
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { PhotoTropLourde, reduirePhoto } from '../stage/photo';

const MOMENTS = new Set(['envoi', 'abandon', 'fermeture']);

/** Efface un fichier local. Une absence de fichier ne fait rien. */
export const effacerCopie = (uri) => {
  if (!uri) return;
  try {
    const fichier = new File(uri);
    if (fichier.exists) fichier.delete();
  } catch {
    // déjà parti
  }
};

/**
 * Efface la copie tenue par l'écran : photo réduite, capture de l'appareil, PDF du sélecteur.
 * La photo choisie dans la galerie n'est pas le fichier de l'étudiant : seule la réduite part.
 * Appelé après un envoi réussi, à l'abandon et à la fermeture.
 */
export const cloturer = (fichier, moment) => {
  if (!MOMENTS.has(moment) || !fichier?.uri) return;
  effacerCopie(fichier.uri);
  if (fichier.origine === 'appareil' && fichier.source && fichier.source !== fichier.uri) {
    effacerCopie(fichier.source);
  }
};

const photoReduite = async (asset, origine) => {
  try {
    const reduite = await reduirePhoto(asset);
    return {
      ok: true,
      uri: reduite.uri,
      octets: reduite.octets,
      mime: 'image/jpeg',
      source: asset.uri,
      origine,
      vignette: true,
    };
  } catch (erreur) {
    if (erreur instanceof PhotoTropLourde) return { ok: false, raison: 'lourde' };
    return { ok: false, raison: 'echec' };
  }
};

const ouvrirImages = async (lancer, origine, demander) => {
  let permission;
  try {
    permission = await demander();
  } catch {
    return { ok: false, raison: 'permission' };
  }
  if (!permission?.granted) return { ok: false, raison: 'permission' };
  let choix;
  try {
    choix = await lancer({ mediaTypes: ['images'], allowsMultipleSelection: false, quality: 1, exif: false });
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (choix?.canceled || !choix?.assets?.[0]?.uri) return { ok: false, raison: 'annule' };
  return photoReduite(choix.assets[0], origine);
};

/** Autorisation de l'appareil demandée au moment du geste, puis réduction. */
export const prendrePhoto = () => ouvrirImages(
  (options) => ImagePicker.launchCameraAsync(options),
  'appareil',
  () => ImagePicker.requestCameraPermissionsAsync(),
);

export const choisirPhoto = () => ouvrirImages(
  (options) => ImagePicker.launchImageLibraryAsync(options),
  'galerie',
  () => ImagePicker.requestMediaLibraryPermissionsAsync(),
);

/** Le sélecteur copie le PDF dans le cache : cette copie sera effacée. */
export const choisirPdf = async () => {
  let resultat;
  try {
    resultat = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false });
  } catch {
    return { ok: false, raison: 'echec' };
  }
  if (resultat?.canceled || !resultat?.assets?.[0]?.uri) return { ok: false, raison: 'annule' };
  const choisi = resultat.assets[0];
  let octets = choisi.size ?? 0;
  if (!octets) {
    try {
      octets = new File(choisi.uri).size ?? 0;
    } catch {
      octets = 0;
    }
  }
  return { ok: true, uri: choisi.uri, octets, mime: 'application/pdf', origine: 'pdf', vignette: false };
};
