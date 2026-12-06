import { useEffect, useState } from 'react';
import { ScrollView, Switch, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import Ecran from '../../board/Ecran';
import { useAuth } from '../../auth/AuthContext';
import { changerLangue } from '../../i18n';
import { desinscrireDesNotifications, inscrireAuxNotifications, notificationsActives } from '../../push';
import { creerStyles, espace, MODES, usePreferenceTheme, useTheme } from '../../theme';
import { useMargeOnglets } from '../../verre/Verre';
import { ajouterAuCalendrier } from '../../agenda';
import Bouton from '../../ui/Bouton';
import Carte from '../../ui/Carte';
import Choix from '../../ui/Choix';

/**
 * Compte : profil, apparence (automatique, clair ou sombre), langue, notifications, téléphone de l'appel, déconnexion.
 * Étude du style (§ 5.3) : réglages en pilule (Choix), blocs en cartes, boutons en pilule.
 */
export default function Compte() {
  const { couleurs } = useTheme();
  const styles = useStyles();
  const margeBas = useMargeOnglets();
  const { t, i18n } = useTranslation();
  const { utilisateur, deconnexion } = useAuth();
  const router = useRouter();
  const [erreurAgenda, setErreurAgenda] = useState(false);
  const [alertes, setAlertes] = useState(false);
  const [occupe, setOccupe] = useState(false);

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
    <Ecran titre={t('app.onglets.compte')}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} scrollIndicatorInsets={{ bottom: margeBas }}>
        <Text style={styles.section}>{t('app.compte.profil')}</Text>
        <Carte>
          <Text style={styles.nom}>{[utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ')}</Text>
          <Text style={styles.detail}>{utilisateur?.identifiant || utilisateur?.email}</Text>
          {utilisateur?.niveau ? <Text style={styles.detail}>{utilisateur.niveau}</Text> : null}
        </Carte>

        <Apparence />

        <Text style={styles.section}>{t('app.compte.langue')}</Text>
        <Choix style={styles.choix} valeur={i18n.language} changer={changerLangue} accessibilityLabel={t('app.compte.langue')} options={[{ valeur: 'fr', libelle: 'Français' }, { valeur: 'en', libelle: 'English' }]} />

        <Text style={styles.section}>{t('app.compte.notifications')}</Text>
        <Carte style={styles.ligne}>
          <Text style={[styles.detail, { flex: 1 }]}>{t('app.compte.notificationsAide')}</Text>
          <Switch value={alertes} disabled={occupe} onValueChange={basculerAlertes} trackColor={{ true: couleurs.enCours, false: couleurs.bord }} accessibilityLabel={t('app.compte.notifications')} />
        </Carte>

        <Text style={styles.section}>{t('app.compte.agenda')}</Text>
        <Carte>
          <Text style={styles.detail}>{t('app.compte.agendaAide')}</Text>
          <Bouton titre={t('app.compte.agendaAjouter')} icone="ajouterAgenda" variante="secondaire" onPress={() => ajouterAuCalendrier(couleurs).catch(() => setErreurAgenda(true))} style={styles.action} />
          {erreurAgenda ? <Text style={styles.detail}>{t('app.compte.agendaErreur')}</Text> : null}
        </Carte>

        <Text style={styles.section}>{t('app.compte.telephone')}</Text>
        <Carte>
          <Text style={styles.detail}>{t('app.compte.telephoneAide')}</Text>
          <Bouton titre={t('app.compte.telephoneOuvrir')} icone="telephone" variante="secondaire" onPress={() => router.push('/telephone')} style={styles.action} />
        </Carte>

        <Bouton titre={t('app.compte.deconnexion')} icone="deconnexion" variante="discret" onPress={deconnexion} style={styles.deconnexion} />
        <Text style={styles.version}>{t('app.compte.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
      </ScrollView>
    </Ecran>
  );
}

/** Apparence : le mode automatique (celui du téléphone), clair ou sombre. */
function Apparence() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { preference, changer } = usePreferenceTheme();

  return (
    <>
      <Text style={styles.section}>{t('app.compte.theme')}</Text>
      <Choix
        style={styles.choix}
        valeur={preference.mode}
        changer={(mode) => changer({ mode })}
        accessibilityLabel={t('app.compte.mode')}
        options={MODES.map((mode) => ({ valeur: mode, libelle: t(`app.compte.modes.${mode}`), icone: mode }))}
      />
    </>
  );
}

const useStyles = creerStyles((t) => ({
  section: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.intertitre, textTransform: t.capitales, letterSpacing: espace(t, 1.2), paddingHorizontal: t.espaces.base, paddingTop: t.espaces.large, paddingBottom: t.espaces.petit },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: t.espaces.moyen },
  nom: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.titre },
  detail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, lineHeight: 20 },
  choix: { marginHorizontal: t.espaces.base },
  action: { alignSelf: 'flex-start', marginTop: t.espaces.mini },
  deconnexion: { alignSelf: 'center', marginTop: t.espaces.large },
  version: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.legende, textAlign: 'center', marginTop: t.espaces.petit },
}));
