// Rôle : groupe Alertes du Compte. Si le téléphone les refuse, l'écran le dit et ouvre ses réglages (G10-3).
import { useEffect, useState } from 'react';
import { AppState, Linking, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { desinscrireDesNotifications, etatAutorisation, inscrireAuxNotifications, notificationsActives, pushActive } from '../push';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import LigneBascule from './LigneBascule';

const lireEtat = async () => ({ inscrit: await notificationsActives(), autorisation: await etatAutorisation().catch(() => null) });

/** `children` : les autres lignes du groupe (déclarer un téléphone) */
export default function GroupeAlertes({ children }) {
  return (
    <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
      {pushActive ? <ReglagePush /> : null}
      {children}
    </View>
  );
}

function ReglagePush() {
  const { t } = useTranslation();
  const [etat, setEtat] = useState({ inscrit: false, autorisation: null });
  const [occupe, setOccupe] = useState(false);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    let vivant = true;
    const relire = () => lireEtat().then((lu) => { if (vivant) setEtat(lu); }).catch(() => {});
    relire();
    // Au retour des réglages du téléphone, l'autorisation a pu changer
    const ecoute = AppState.addEventListener('change', (phase) => { if (phase === 'active') relire(); });
    return () => {
      vivant = false;
      ecoute.remove();
    };
  }, []);

  const basculer = async (actif) => {
    setOccupe(true);
    setEchec(false);
    let rate = false;
    try {
      if (actif) await inscrireAuxNotifications();
      else await desinscrireDesNotifications();
    } catch {
      rate = actif;
    }
    const lu = await lireEtat().catch(() => ({ inscrit: false, autorisation: null }));
    setEtat(lu);
    // Autorisées par le téléphone, mais pas inscrites : l'appel n'a pas abouti
    setEchec(rate || (actif && !lu.inscrit && lu.autorisation === 'accordee'));
    setOccupe(false);
  };

  const coupees = etat.autorisation === 'refusee';

  return (
    <>
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.tableau.alertes')}</Text>
      <LigneBascule titre={t('app.compte.notifications')} aide={t('app.compte.notificationsAide')} valeur={etat.inscrit && !coupees} onChanger={basculer} desactive={occupe} />
      {coupees ? (
        <View className="px-4 pb-2">
          <Text className="font-texte text-base leading-6 text-lettre" accessibilityLiveRegion="polite">{t('app.compte.alertesCoupees')}</Text>
          <Appui onPress={() => Linking.openSettings().catch(() => {})} accessibilityRole="button" exterieur="self-start" className="min-h-12 justify-center">
            <Text className="font-demi text-base text-accent">{t('app.compte.ouvrirReglages')}</Text>
          </Appui>
        </View>
      ) : null}
      <ErreurAnnoncee classe="px-4 pb-3">{echec ? t('app.compte.alertesEchec') : ''}</ErreurAnnoncee>
    </>
  );
}
