// Rôle : retour haptique léger (avenant 2, réponse 32) : appui des actions principales et moments rares ; désactivable dans Compte.
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLE = 'iplanner.haptique';
let actif = true;

/** Reprend le choix de cet appareil (actif par défaut) */
export const restaurerHaptique = async () => {
  try {
    actif = (await AsyncStorage.getItem(CLE)) !== 'non';
  } catch {
    actif = true;
  }
  return actif;
};

export const haptiqueActif = () => actif;

export const changerHaptique = async (oui) => {
  actif = Boolean(oui);
  await AsyncStorage.setItem(CLE, actif ? 'oui' : 'non').catch(() => {});
};

/** Appui d'une action principale : impact léger. Jamais sur le défilement ni sur les onglets. */
export const toucher = () => {
  if (actif) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

/** Moment rare réussi (présence validée, devoir déposé) */
export const reussir = () => {
  if (actif) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};
