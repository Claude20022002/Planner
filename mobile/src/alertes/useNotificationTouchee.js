// Rôle : ouvrir l'écran d'une notification touchée, que l'application soit ouverte, en arrière-plan ou fermée. Sans session, le toucher attend la connexion : le rôle du compte choisit l'écran.
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Notifications } from '../notifications';
import { ecranDeNotification } from './notification';

// Le toucher qui lance l'application arrive parfois par les deux voies : il n'ouvre l'écran qu'une fois.
let derniere = null;

/** Une notification locale garde le même identifiant d'un envoi à l'autre (le minuteur) : sa date la distingue. */
const cleDe = (reponse) => {
  const { request, date } = reponse?.notification ?? {};
  return request ? `${request.identifier}@${date}` : null;
};

/** Le toucher qui a lancé l'application ne passe pas par l'écoute : il se lit une fois. Absent de certaines plateformes. */
const toucherDeDepart = () => {
  try {
    return Notifications.getLastNotificationResponse?.() ?? null;
  } catch {
    return null;
  }
};

const oublier = () => {
  try {
    Notifications.clearLastNotificationResponse?.();
  } catch {
    // Sans cette fonction, la clé suffit à ne pas rouvrir l'écran
  }
};

export default function useNotificationTouchee(connecte) {
  const router = useRouter();

  useEffect(() => {
    if (!Notifications || !connecte) return undefined;
    const ouvrir = (reponse) => {
      const cle = cleDe(reponse);
      if (!cle || cle === derniere) return;
      derniere = cle;
      oublier();
      ecranDeNotification(reponse).then((ecran) => router.push(ecran));
    };
    ouvrir(toucherDeDepart());
    const abonnement = Notifications.addNotificationResponseReceivedListener?.(ouvrir);
    return () => abonnement?.remove();
  }, [connecte, router]);
}
