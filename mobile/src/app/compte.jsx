// Rôle : page Compte, poussée par-dessus les onglets : photo locale, réglages, sites web, scolarité, carrière (CV et LinkedIn), mot de passe, déconnexion.
import { useEffect, useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import Check from 'lucide-react-native/icons/check';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran from '../board/Ecran';
import { useAuth } from '../auth/AuthContext';
import GroupeCarriere from '../compte/GroupeCarriere';
import GroupeSurLeWeb from '../compte/GroupeSurLeWeb';
import { sonderAbsences } from '../etudes/justificatifsC';
import GroupeScolarite from '../documents/GroupeScolarite';
import PhotoProfil from '../compte/PhotoProfil';
import { textesCompte } from '../compte/textes';
import { changerLangue } from '../i18n';
import { desinscrireDesNotifications, inscrireAuxNotifications, notificationsActives } from '../push';
import { MODES, usePreferenceTheme, useTheme } from '../theme';
import { ajouterAuCalendrier } from '../agenda';
import Apparition, { useCascade } from '../ui/Apparition';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import { changerHaptique, haptiqueActif } from '../ui/haptique';

const CASCADE = 'compte';

function Bloc({ rang, children }) {
  return <Apparition cle={CASCADE} rang={rang}>{children}</Apparition>;
}

function Filet() {
  return <View className="ms-4 h-px bg-filet" />;
}

function LigneChoix({ titre, actif, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: actif }} accessibilityLabel={titre} className="min-h-12 flex-row items-center px-4 py-3">
      <Text className={`flex-1 text-base text-lettre ${actif ? 'font-demi' : 'font-texte'}`}>{titre}</Text>
      {actif ? <Icone de={Check} taille={20} couleur={couleurs.accent} /> : null}
    </Appui>
  );
}

function LigneLien({ titre, aide, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={aide ? `${titre}. ${aide}` : titre} className="min-h-12 flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="font-texte text-base text-lettre">{titre}</Text>
        {aide ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{aide}</Text> : null}
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}

/** Compte ouvert depuis l'avatar : un retour en haut, les groupes apparaissent une fois. */
export default function Compte() {
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const { t, i18n } = useTranslation();
  const { utilisateur, deconnexion } = useAuth();
  const router = useRouter();
  const { preference, changer } = usePreferenceTheme();
  const textes = textesCompte(i18n.language);
  const [erreurAgenda, setErreurAgenda] = useState(false);
  const [absencesOuvertes, setAbsencesOuvertes] = useState(false);
  const [alertes, setAlertes] = useState(false);
  const [vibrations, setVibrations] = useState(haptiqueActif());
  const [occupe, setOccupe] = useState(false);
  useCascade(CASCADE, true);

  useEffect(() => {
    notificationsActives().then(setAlertes);
  }, []);

  useEffect(() => {
    if (utilisateur?.role !== 'etudiant') return undefined;
    let vivant = true;
    sonderAbsences().then((ouverte) => { if (vivant) setAbsencesOuvertes(ouverte); }).catch(() => {});
    return () => { vivant = false; };
  }, [utilisateur?.role]);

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
    <Ecran
      titre={t('app.onglets.compte')}
      espaces={false}
      retour={<BoutonEntete icone={ChevronLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }} scrollIndicatorInsets={{ bottom: margeBas }}>
        <Bloc rang={0}>
          <PhotoProfil key={utilisateur?.id_user ?? 'aucun'} utilisateur={utilisateur} textes={textes} />
        </Bloc>

        <Bloc rang={1}>
        <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
          <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.tableau.alertes')}</Text>
          <View className="min-h-12 flex-row items-center gap-3 px-4 py-3">
            <View className="flex-1">
              <Text className="font-texte text-base text-lettre">{t('app.compte.notifications')}</Text>
              <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{t('app.compte.notificationsAide')}</Text>
            </View>
            <Switch value={alertes} disabled={occupe} onValueChange={basculerAlertes} trackColor={{ true: couleurs.accent, false: couleurs.filet }} accessibilityLabel={t('app.compte.notifications')} />
          </View>
          <Filet />
          <LigneLien titre={t('app.compte.telephone')} aide={t('app.compte.telephoneAide')} onPress={() => router.push('/telephone')} />
        </View>
        </Bloc>

        <Bloc rang={2}>
        <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
          <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.compte.langue')}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={t('app.compte.langue')}>
            {['fr', 'en'].map((langue, index) => (
              <View key={langue}>
                {index > 0 ? <Filet /> : null}
                <LigneChoix titre={langue === 'fr' ? 'Français' : 'English'} actif={i18n.language?.startsWith(langue)} onPress={() => changerLangue(langue)} />
              </View>
            ))}
          </View>
          <Filet />
          <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.compte.theme')}</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel={t('app.compte.mode')}>
            {MODES.map((mode, index) => (
              <View key={mode}>
                {index > 0 ? <Filet /> : null}
                <LigneChoix titre={t(`app.compte.modes.${mode}`)} actif={preference.mode === mode} onPress={() => changer({ mode })} />
              </View>
            ))}
          </View>
          <Filet />
          <View className="min-h-12 flex-row items-center gap-3 px-4 py-3">
            <View className="flex-1">
              <Text className="font-texte text-base text-lettre">{t('app.compte.vibrations')}</Text>
              <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{t('app.compte.vibrationsAide')}</Text>
            </View>
            <Switch
              value={vibrations}
              onValueChange={(oui) => { setVibrations(oui); changerHaptique(oui); }}
              trackColor={{ true: couleurs.accent, false: couleurs.filet }}
              accessibilityLabel={t('app.compte.vibrations')}
            />
          </View>
        </View>
        </Bloc>

        <Bloc rang={3}>
          <GroupeSurLeWeb role={utilisateur?.role} textes={textes} langue={i18n.language} />
        </Bloc>
        <Bloc rang={4}>
          <GroupeCarriere key={utilisateur?.id_user ?? 'aucun'} idUser={utilisateur?.id_user} textes={textes} langue={i18n.language} />
        </Bloc>

        <Bloc rang={5}>
          <GroupeScolarite />
          {absencesOuvertes ? (
            <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
              <LigneLien titre={t('app.justificatifs.compteTitre')} aide={t('app.justificatifs.compteAide')} onPress={() => router.push('/etudes/absences')} />
            </View>
          ) : null}
        </Bloc>

        <Bloc rang={6}>
        <View className="mx-4 mt-6 rounded-petit bg-cellule px-4 py-3">
          <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.compte.agenda')}</Text>
          <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{t('app.compte.agendaAide')}</Text>
          <Appui
            onPress={() => ajouterAuCalendrier(couleurs).catch(() => setErreurAgenda(true))}
            accessibilityRole="button"
            className="mt-3 min-h-12 items-center justify-center rounded-pilule bg-accent px-4"
          >
            <Text className="font-demi text-base text-sur-accent">{t('app.compte.agendaAjouter')}</Text>
          </Appui>
          <ErreurAnnoncee classe="mt-2">{erreurAgenda ? t('app.compte.agendaErreur') : ''}</ErreurAnnoncee>
        </View>
        </Bloc>

        <Bloc rang={7}>
          <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
            <LigneLien titre={t('app.connexion.motDePasse')} aide={textes.motDePasseAide} onPress={() => router.push('/changer-mot-de-passe')} />
          </View>
        </Bloc>

        <Bloc rang={8}>
          <View className="mx-4 mt-8 overflow-hidden rounded-petit bg-cellule">
            <Appui onPress={deconnexion} accessibilityRole="button" accessibilityLabel={t('app.compte.deconnexion')} className="min-h-12 items-center justify-center px-4 py-3">
              <Text className="font-demi text-base text-annule">{t('app.compte.deconnexion')}</Text>
            </Appui>
          </View>
        </Bloc>
        <Text className="mb-2 mt-4 text-center font-texte text-sm text-lettre-attenuee">{t('app.compte.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
      </ScrollView>
    </Ecran>
  );
}
