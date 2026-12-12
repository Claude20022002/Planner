// Rôle : annonces de l'école, puis alertes de planning (sans doublon d'une annonce), marquées lues à l'ouverture. Rechargées au retour pour la pastille « non lue ».
import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import X from 'lucide-react-native/icons/x';
import Ecran from '../board/Ecran';
import { useAuth } from '../auth/AuthContext';
import { chargerAlertes, chargerAnnonces, marquerAlertesLues } from '../api/donnees';
import { alerteOuvrable, ecranDeLien } from '../alertes/liens';
import { alertesAMontrer, libelleAlerte, resteNonLue, textesAlertes } from '../alertes/liste';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import { classerLecture } from '../ui/EtatLecture';
import EtatLecture from '../ui/EtatLecture';
import { SqueletteListe } from '../ui/Squelette';

export default function Alertes() {
  const { couleurs } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { utilisateur } = useAuth();
  const margeBas = useSafeAreaInsets().bottom;
  const tx = textesAlertes(i18n.language);
  const [alertes, setAlertes] = useState(null);
  const [cause, setCause] = useState(null);
  const [annonces, setAnnonces] = useState(null);
  const [essai, setEssai] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!utilisateur) return undefined;
      let vivant = true;
      chargerAlertes(utilisateur.id_user, { nonLues: false })
        .then((liste) => {
          if (!vivant) return;
          // Les points « non lue » restent visibles pendant cette lecture ; le serveur les note lues tout de suite
          setAlertes(liste);
          setCause(null);
          if (resteNonLue(liste)) marquerAlertesLues(utilisateur.id_user).catch(() => {});
        })
        .catch((erreur) => {
          if (!vivant) return;
          setAlertes([]);
          setCause(classerLecture(erreur) === 'horsLigne' ? 'horsLigne' : 'echec');
        });
      chargerAnnonces().then((liste) => vivant && setAnnonces(liste)).catch(() => vivant && setAnnonces(null));
      return () => { vivant = false; };
    }, [utilisateur, essai])
  );

  const dateCourte = (d) => new Date(d).toLocaleString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const carte = (cle, enfants, onPress, libelle) => {
    const classe = 'mx-4 mb-3 flex-row items-start gap-3 rounded-petit bg-cellule px-4 py-3';
    if (!onPress) return <View key={cle} className={classe} accessible accessibilityLabel={libelle}>{enfants}</View>;
    return (
      <Appui key={cle} onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className={classe}>
        {enfants}
        <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
      </Appui>
    );
  };

  const enTete = annonces?.annonces.length ? (
    <View>
      <View className="flex-row items-baseline justify-between px-4 pb-2 pt-4">
        <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.annonces.titre')}</Text>
        {annonces.non_lues ? <Text className="font-demi text-sm text-accent">{t('app.annonces.nonLues', { count: annonces.non_lues })}</Text> : null}
      </View>
      {annonces.annonces.slice(0, 5).map((a) => carte(
        a.id,
        <>
          <View className="mt-1.5 h-2 w-2 rounded-pilule" style={{ backgroundColor: a.lu_le ? 'transparent' : couleurs.accent }} />
          <View className="flex-1">
            <Text className={`text-base text-lettre ${a.lu_le ? 'font-texte' : 'font-demi'}`} numberOfLines={2}>{a.titre}</Text>
            <Text className="mt-0.5 font-texte text-sm leading-5 text-lettre-attenuee" numberOfLines={2}>{a.corps}</Text>
            <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{a.cible}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{dateCourte(a.date)}</Text>
          </View>
        </>,
        () => router.push(`/annonce/${a.id}`),
        `${a.lu_le ? '' : `${tx.enTete}. `}${a.titre}. ${a.cible}`,
      ))}
      <Text className="px-4 pb-2 pt-2 font-demi text-base text-lettre" accessibilityRole="header">{t('app.alertes.titre')}</Text>
    </View>
  ) : null;

  return (
    <Ecran titre={t('app.alertes.titre')} retour={retour} espaces={false}>
      <FlatList
        data={alertesAMontrer(alertes)}
        keyExtractor={(a) => String(a.id_notification)}
        contentContainerStyle={{ paddingBottom: margeBas + 16 }}
        ListHeaderComponent={enTete}
        ListEmptyComponent={
          alertes === null ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View>
            : cause === 'echec' ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
              : cause === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={tx.horsLigne} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
                : <EtatLecture etat="vide" phrase={t('app.alertes.vide')} />
        }
        renderItem={({ item: a }) => {
          const quand = dateCourte(a.createdAt || a.date_creation);
          const corps = (
            <>
              {!a.lue ? <View className="mt-1.5 h-2 w-2 rounded-pilule" style={{ backgroundColor: couleurs.accent }} /> : <View className="w-2" />}
              <View className="flex-1">
                <Text className="font-demi text-base text-lettre">{a.titre}</Text>
                <Text className="mt-0.5 font-texte text-sm leading-5 text-lettre-attenuee">{a.message}</Text>
                <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{quand}</Text>
              </View>
            </>
          );
          return carte(a.id_notification, corps, alerteOuvrable(a.lien) ? () => router.push(ecranDeLien(a.lien)) : null, libelleAlerte(i18n.language, a));
        }}
      />
    </Ecran>
  );
}
