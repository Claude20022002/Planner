import { useEffect, useState } from 'react';
import { Switch, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import Bell from 'lucide-react-native/icons/bell';
import CalendarPlus from 'lucide-react-native/icons/calendar-plus';
import Smartphone from 'lucide-react-native/icons/smartphone';
import { changerLangue } from '../../i18n';
import { desinscrireDesNotifications, inscrireAuxNotifications, notificationsActives } from '../../push';
import { MODES, usePreferenceTheme, useTheme } from '../../theme';
import { ajouterAuCalendrier } from '../../agenda';
import '../../a/textes';
import Choix from '../../a/Choix';
import Ligne, { Groupe } from '../../a/Ligne';
import Page from '../../a/Page';
import ReglageRappel from '../../a/ReglageRappel';
import { useStyleA } from '../../a/style';

/**
 * Réglages, page de la pile ouverte depuis Moi (plan mob-version-a.md, § 4.1 et question 17 : l'ancien
 * onglet Compte). Apparence (automatique, clair, sombre) et langue en choix à pilules ; alertes des
 * changements (interrupteur) ; rappel avant chaque cours (A27) ; agenda du téléphone ; téléphone de l'appel ; version. Les textes sont
 * ceux de l'ancien Compte (i18n.js), déjà traduits. Le changement de mot de passe d'un compte
 * connecté n'a pas d'écran dans l'application (seul le premier accès, MOB-11) : il reste sur le site.
 */
export default function Reglages() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const { palette, textes } = useStyleA();
  const { preference, changer } = usePreferenceTheme();
  const [alertes, setAlertes] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [erreurAgenda, setErreurAgenda] = useState(false);

  useEffect(() => {
    notificationsActives().then(setAlertes);
  }, []);

  const basculerAlertes = async (actif) => {
    setOccupe(true);
    try {
      if (actif) setAlertes(Boolean(await inscrireAuxNotifications()));
      else {
        await desinscrireDesNotifications();
        setAlertes(false);
      }
    } catch {
      setAlertes(await notificationsActives());
    } finally {
      setOccupe(false);
    }
  };

  return (
    <Page titre={t('a.moi.reglages')}>
      <Groupe titre={t('app.compte.theme')}>
        <Choix libelle={t('app.compte.mode')} valeur={preference.mode} onChoisir={(mode) => changer({ mode })} options={MODES.map((m) => ({ valeur: m, libelle: t(`app.compte.modes.${m}`) }))} />
      </Groupe>

      <Groupe titre={t('app.compte.langue')}>
        <Choix libelle={t('app.compte.langue')} valeur={i18n.language} onChoisir={changerLangue} options={['fr', 'en'].map((l) => ({ valeur: l, libelle: t(`a.langues.${l}`) }))} />
      </Groupe>

      <Groupe>
        <Ligne
          icone={Bell}
          libelle={t('app.compte.notifications')}
          detail={t('app.compte.notificationsAide')}
          fin={<Switch value={alertes} disabled={occupe} onValueChange={basculerAlertes} trackColor={{ true: palette.accent, false: palette.filet }} accessibilityLabel={t('app.compte.notifications')} />}
        />
        <ReglageRappel />
        <Ligne
          icone={CalendarPlus}
          libelle={t('app.compte.agendaAjouter')}
          detail={t('app.compte.agendaAide')}
          onPress={() => {
            setErreurAgenda(false);
            ajouterAuCalendrier(couleurs).catch(() => setErreurAgenda(true));
          }}
        />
        {erreurAgenda ? (
          <Text style={textes.attenue} accessibilityLiveRegion="polite">
            {t('app.compte.agendaErreur')}
          </Text>
        ) : null}
        <Ligne icone={Smartphone} libelle={t('app.compte.telephoneOuvrir')} detail={t('app.compte.telephoneAide')} onPress={() => router.push('/telephone')} />
      </Groupe>

      <Text style={textes.petit}>{t('app.compte.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
    </Page>
  );
}
