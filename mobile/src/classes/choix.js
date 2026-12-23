// Rôle : choisir un fichier, une photo ou préparer un lien pour un support de classe (MOB-23, lot 1).
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

const TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

const fichierDe = (asset) => ({
  uri: asset.uri,
  nom: asset.name || asset.fileName || 'document.pdf',
  type: asset.mimeType || 'application/pdf',
  octets: asset.size || asset.fileSize || 0,
});

export const choisirFichierSupport = async () => {
  const choix = await DocumentPicker.getDocumentAsync({ type: TYPES, copyToCacheDirectory: true, multiple: false });
  if (choix.canceled || !choix.assets?.length) return null;
  return fichierDe(choix.assets[0]);
};

export const prendrePhotoSupport = async () => {
  const autorisation = await ImagePicker.requestCameraPermissionsAsync();
  if (!autorisation.granted) return { refuse: 'appareil' };
  const choix = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8, exif: false });
  if (choix.canceled || !choix.assets?.length) return null;
  return fichierDe({ ...choix.assets[0], name: choix.assets[0].fileName || 'photo.jpg', mimeType: choix.assets[0].mimeType || 'image/jpeg' });
};

export const choisirPieceAnnonce = async () => {
  const choix = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (choix.canceled || !choix.assets?.length) return null;
  return fichierDe(choix.assets[0]);
};

export const choisirPhotoSupport = async () => {
  const choix = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, quality: 0.8, exif: false });
  if (choix.canceled || !choix.assets?.length) return null;
  return fichierDe({ ...choix.assets[0], name: choix.assets[0].fileName || 'photo.jpg', mimeType: choix.assets[0].mimeType || 'image/jpeg' });
};
