// Rôle : gérer l'inscription au push et le nombre sur l'icône de l'application.
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import { Notifications, pushDisponible } from './notifications';
import Constants from 'expo-constants';
import { lireAvisPerdus } from '../../shared/cours/avisPerdus.js';
import { planner } from './api/client';
import { effacerPushToken, enregistrerPushToken, lirePushToken } from './auth/stockage';

/**
 * Notifications push (reports, annulations, changements de salle) : l'appareil s'inscrit auprès
 * de Planner après la connexion, et se désinscrit à la déconnexion. Canal Android « planning »,
 * le même que celui des envois de Planner (services/push.js).
 */

export const pushActive = process.env.EXPO_PUBLIC_NOTIFICATIONS_PUSH !== '0';

// shouldSetBadge reste faux : au premier plan, l'application pose elle-même le total (pastilles).
// Posé même quand le push est coupé : la fin du minuteur (MOB-30) est une alerte locale, muette sans lui.
Notifications?.setNotificationHandler({
  // « Des étudiants sont perdus » arrive en plein cours : elle se montre sans sonner
  handleNotification: async (notification) => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: !lireAvisPerdus(notification?.request?.content?.data?.lien), shouldSetBadge: false }),
});

/**
 * Nombre sur l'icône : un total, pas un ajout. Zéro l'efface.
 * iOS l'applique ; un lanceur Android peut l'ignorer, ce n'est pas un échec.
 */
export const poserNombreIcone = async (nombre) => {
  if (!pushActive || typeof Notifications?.setBadgeCountAsync !== 'function') return;
  const n = Number.isInteger(nombre) && nombre > 0 ? nombre : 0;
  try {
    await Notifications.setBadgeCountAsync(n);
  } catch {
    // Lanceur sans nombre, ou autorisation d'icône refusée.
  }
};

export const inscrireAuxNotifications = async () => {
  // Les push n'arrivent que sur un vrai téléphone (pas un émulateur sans services Google), hors Expo Go Android
  if (!pushActive || !pushDisponible || !Device.isDevice) return null;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('planning', {
      name: 'Emploi du temps',
      importance: Notifications.AndroidImportance.HIGH,
    });
    await Notifications.setNotificationChannelAsync('cours', {
      name: 'Pendant le cours',
      importance: Notifications.AndroidImportance.HIGH,
      sound: null,
      enableVibrate: false,
    });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
  if (status !== 'granted') return null;

  const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
  if (!projectId) return null;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await planner('/push-tokens', { method: 'POST', body: { token, plateforme: Platform.OS === 'ios' ? 'ios' : 'android' } });
  await enregistrerPushToken(token);
  return token;
};

/** À la déconnexion : le téléphone ne reçoit plus les alertes de ce compte, et l'icône revient à zéro. */
export const desinscrireDesNotifications = async () => {
  try {
    const token = await lirePushToken();
    if (token) {
      await planner(`/push-tokens/${encodeURIComponent(token)}`, { method: 'DELETE' }).catch(() => {});
      await effacerPushToken().catch(() => {});
    }
  } catch {
    // Le jeton reste : le nombre de l'icône s'efface quand même.
  }
  await poserNombreIcone(0);
};

export const notificationsActives = async () => pushActive && Boolean(await lirePushToken().catch(() => null));

/**
 * Où en est l'autorisation des alertes sur ce téléphone : 'accordee', 'a_demander', 'refusee',
 * ou null là où le push n'existe pas (Expo Go sur Android, émulateur).
 */
export const etatAutorisation = async () => {
  if (!pushActive || !pushDisponible || !Device.isDevice) return null;
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return 'accordee';
  return canAskAgain === false ? 'refusee' : 'a_demander';
};

/**
 * Après la connexion : réinscrit le téléphone sans rien demander si les alertes sont déjà
 * autorisées. La première demande passe par la proposition du premier lancement (R-11), qui
 * explique à quoi servent les alertes avant la fenêtre du système.
 */
export const inscrireSiAutorise = async () => ((await etatAutorisation()) === 'accordee' ? inscrireAuxNotifications() : null);
