// Rôle : lit les premiers octets d'un fichier du téléphone, sans le charger en entier.
import { File } from 'expo-file-system';

/** Les `n` premiers octets. Un fichier illisible rejette : l'appelant n'envoie rien. */
export const premiersOctets = async (uri, n = 16) => {
  const vue = new Uint8Array(await new File(uri).slice(0, n).arrayBuffer());
  return vue;
};
