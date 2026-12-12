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
import LigneAnnonce from '../annonces/LigneAnnonce';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Groupe, { Filet } from '../ui/Groupe';
import Icone from '../ui/Icone';
import EtatLecture, { classerLecture } from '../ui/EtatLecture';
import { SqueletteListe } from '../ui/Squelette';
import { jourEtHeure } from '../quand';

/** Les suivantes sont derrière « Toutes les annonces » (G3-12) */
const ANNONCES_EN_TETE = 5;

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

  const dateCourte = (d) => jourEtHeure(d, i18n.language);
  const retour = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  const enTete = annonces?.annonces.length ? (
    <View>
      <View className="flex-row items-baseline justify-between px-4 pb-2 pt-4">
        <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.annonces.titre')}</Text>
        {annonces.non_lues ? <Text className="font-demi text-sm text-accent">{t('app.annonces.nonLues', { count: annonces.non_lues })}</Text> : null}
      </View>
      <Groupe>
        {annonces.annonces.slice(0, ANNONCES_EN_TETE).map((a) => <LigneAnnonce key={a.id} annonce={a} onPress={() => router.push(`/annonce/${a.id}`)} />)}
        {annonces.annonces.length > ANNONCES_EN_TETE ? (
          <Appui onPress={() => router.push('/annonces')} accessibilityRole="button" accessibilityLabel={t('app.annonces.toutes')} className="min-h-12 flex-row items-center gap-3 px-4 py-3">
            <Text className="flex-1 font-demi text-base text-accent">{t('app.annonces.toutes')}</Text>
            <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
          </Appui>
        ) : null}
      </Groupe>
      <Text className="px-4 pb-2 pt-6 font-demi text-base text-lettre" accessibilityRole="header">{t('app.alertes.titre')}</Text>
    </View>
  ) : null;

  const liste = alertesAMontrer(alertes);
  /** La première et la dernière ligne portent l'arrondi du bloc : la liste reste défilante, donc sans Groupe */
  const ligne = (a, index) => {
    const ouvrir = alerteOuvrable(a.lien) ? () => router.push(ecranDeLien(a.lien)) : null;
    const libelle = libelleAlerte(i18n.language, a);
    const classe = 'flex-row items-start gap-3 px-4 py-3';
    const contenu = (
      <>
        <View className={`mt-1.5 h-2 w-2 rounded-pilule ${a.lue ? '' : 'bg-accent'}`} />
        <View className="flex-1">
          <Text className={`text-base text-lettre ${a.lue ? 'font-texte' : 'font-demi'}`}>{a.titre}</Text>
          <Text className="mt-0.5 font-texte text-sm leading-5 text-lettre-attenuee">{a.message}</Text>
          <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{dateCourte(a.createdAt || a.date_creation)}</Text>
        </View>
      </>
    );
    return (
      <View className={`mx-4 overflow-hidden bg-cellule ${index === 0 ? 'rounded-t-petit' : ''} ${index === liste.length - 1 ? 'rounded-b-petit' : ''}`}>
        {index > 0 ? <Filet /> : null}
        {ouvrir ? (
          <Appui onPress={ouvrir} accessibilityRole="button" accessibilityLabel={libelle} className={classe}>
            {contenu}
            <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
          </Appui>
        ) : <View className={classe} accessible accessibilityLabel={libelle}>{contenu}</View>}
      </View>
    );
  };

  return (
    <Ecran titre={t('app.alertes.titre')} retour={retour} espaces={false}>
      <FlatList
        data={liste}
        keyExtractor={(a) => String(a.id_notification)}
        contentContainerStyle={{ paddingBottom: margeBas + 16 }}
        ListHeaderComponent={enTete}
        ListEmptyComponent={
          alertes === null ? <View className="px-4 pt-4"><SqueletteListe libelle={t('app.commun.chargement')} /></View>
            : cause === 'echec' ? <EtatLecture etat="echec" phrase={tx.erreur} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
              : cause === 'horsLigne' ? <EtatLecture etat="horsLigne" phrase={tx.horsLigne} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
                : <EtatLecture etat="vide" phrase={t('app.alertes.vide')} />
        }
        renderItem={({ item, index }) => ligne(item, index)}
      />
    </Ecran>
  );
}
