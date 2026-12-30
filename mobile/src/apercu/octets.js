// Rôle : lit les premiers octets d'un fichier du téléphone, sans le charger en entier.
import { File, FileMode } from 'expo-file-system';

/**
 * Les `n` premiers octets. Un fichier illisible rejette : l'appelant n'envoie rien.
 * Pas de `slice()` : il passe par le Blob de React Native, qui refuse les octets sur un vrai téléphone.
 */
export const premiersOctets = async (uri, n = 16) => {
  const lecture = new File(uri).open(FileMode.ReadOnly);
  try {
    return lecture.readBytesSync(n);
  } finally {
    lecture.close();
  }
};
