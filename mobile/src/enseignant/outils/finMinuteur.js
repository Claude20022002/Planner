// Rôle : programmer ou retirer l’unique notification locale du minuteur.
import { Platform } from 'react-native';
import { Notifications } from '../../notifications';
import { textesMinuteur } from './textesMinuteur';

const IDENTIFIANT = 'minuteur-fin';
let file = Promise.resolve();
let demande = 0;
let autorisationDemandee = false;
let attenteAutorisation = null;

const aLaSuite = (faire) => {
  file = file.then(faire).catch(() => 'indisponible');
  return file;
};

const accordee = (permission) => permission.granted || permission.status === 'granted'
  || (Platform.OS === 'ios' && permission.ios?.status != null
    && permission.ios.status === Notifications.IosAuthorizationStatus?.PROVISIONAL);

// Avec le push coupé, app.config.js retire aussi l'autorisation d'alerter du manifeste Android : rien à demander
const sansAutorisationAndroid = () => Platform.OS === 'android' && process.env.EXPO_PUBLIC_NOTIFICATIONS_PUSH === '0';

const disponible = () => Notifications && ['ios', 'android'].includes(Platform.OS) && !sansAutorisationAndroid();

export const programmerFinMinuteur = async (fin, langue, avantProgrammer, nom = '') => {
  const courante = ++demande;
  if (!disponible()) return 'indisponible';
  const tx = textesMinuteur(langue);
  const android = Platform.OS === 'android';
  try {
    if (android) {
      await Notifications.setNotificationChannelAsync(IDENTIFIANT, {
        name: tx.titre,
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        enableVibrate: true,
        showBadge: false,
      });
    }
    let permission = await Notifications.getPermissionsAsync();
    if (courante !== demande) return null;
    if (!accordee(permission) && permission.canAskAgain !== false) {
      if (!autorisationDemandee) {
        autorisationDemandee = true;
        attenteAutorisation = Notifications.requestPermissionsAsync().finally(() => { attenteAutorisation = null; });
      }
      if (attenteAutorisation) permission = await attenteAutorisation;
    }
    if (courante !== demande) return null;
    if (!accordee(permission)) return 'refusee';
    // Seuls les appels qui modifient la notification passent dans la file.
    return aLaSuite(async () => {
      if (courante !== demande) return null;
      if (fin <= Date.now()) return 'indisponible';
      avantProgrammer?.();
      await Notifications.scheduleNotificationAsync({
        identifier: IDENTIFIANT,
        content: { title: tx.termine, ...(nom && { body: nom }), sound: 'default', data: { lien: '/outils/minuteur' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fin, ...(android ? { channelId: IDENTIFIANT } : {}) },
      });
      return courante === demande ? 'programmee' : null;
    });
  } catch {
    return courante === demande ? 'indisponible' : null;
  }
};

export const retirerFinMinuteur = () => {
  demande += 1;
  return aLaSuite(async () => {
    if (!disponible()) return;
    await Notifications.cancelScheduledNotificationAsync(IDENTIFIANT);
    await Notifications.dismissNotificationAsync(IDENTIFIANT);
  });
};
