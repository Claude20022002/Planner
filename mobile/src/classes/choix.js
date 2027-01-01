// Rôle : choisir un fichier pour un support de classe, ou une pièce d’annonce (MOB-23, lot 1).
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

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

export const choisirFichiersSupports = async () => {
  const choix = await DocumentPicker.getDocumentAsync({ type: TYPES, copyToCacheDirectory: true, multiple: true, base64: false });
  if (choix.canceled) return [];
  return choix.assets.map((asset) => {
    const fichier = fichierDe(asset);
    if (fichier.octets) return fichier;
    try {
      return { ...fichier, octets: asset.file?.size ?? new File(asset.uri).size };
    } catch {
      return fichier;
    }
  });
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
