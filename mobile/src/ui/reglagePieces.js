// Rôle : réglage « Toujours télécharger les pièces jointes » (avenant 6, lot 13i) : éteint par défaut, gardé sur l'appareil, même après la déconnexion, comme les vibrations.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CLE_PIECES = 'iplanner.pieces.toujours';
let toujours = false;

/** Relu au démarrage, avec les autres réglages de l'appareil. */
export const restaurerReglagePieces = async () => {
  try {
    toujours = (await AsyncStorage.getItem(CLE_PIECES)) === 'oui';
  } catch {
    toujours = false;
  }
  return toujours;
};

export const toujoursTelecharger = () => toujours;

export const changerReglagePieces = async (oui) => {
  toujours = Boolean(oui);
  await AsyncStorage.setItem(CLE_PIECES, toujours ? 'oui' : 'non').catch(() => {});
};
