// Rôle : toutes les annonces reçues, de la plus récente à la plus ancienne (G3-12) ; une annonce ouverte revient sans son point « non lue ».
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../board/Ecran';
import { ANNONCES_MAX, chargerAnnonces } from '../api/donnees';
import LigneAnnonce from '../annonces/LigneAnnonce';
import { useTheme } from '../theme';
import BoutonEntete from '../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../ui/EtatLecture';
import Groupe from '../ui/Groupe';
import { couleursRoue } from '../ui/rafraichir';

export default function Annonces() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom + 16;
  const [recues, setRecues] = useState(null);
  const [cause, setCause] = useState(null);
  const [rafraichit, setRafraichit] = useState(false);

  const charger = useCallback(
    () =>
      chargerAnnonces(ANNONCES_MAX).then(
        (lu) => { setRecues(lu); setCause(null); },
        (erreur) => setCause(classerLecture(erreur) === 'horsLigne' ? 'horsLigne' : 'echec')
      ),
    []
  );
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const tirer = () => {
    setRafraichit(true);
    charger().finally(() => setRafraichit(false));
  };
  const reessayer = () => {
    setCause(null);
    charger();
  };
  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  const liste = recues?.annonces ?? [];

  return (
    <Ecran titre={t('app.annonces.titre')} retour={retour} espaces={false}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: margeBas }}
        refreshControl={<RefreshControl refreshing={rafraichit} onRefresh={tirer} {...couleursRoue(couleurs)} />}
      >
        {cause ? (
          <EtatLecture etat={cause} phrase={t(cause === 'horsLigne' ? 'app.annonces.listeHorsLigne' : 'app.annonces.listeErreur')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={reessayer} />
        ) : null}
        {!recues && !cause ? <EtatLecture etat="chargement" libelleChargement={t('app.commun.chargement')} /> : null}
        {recues && !cause && !liste.length ? <EtatLecture etat="vide" phrase={t('app.annonces.vide')} /> : null}
        {recues?.non_lues ? <Text className="px-4 pb-2 pt-2 font-demi text-sm text-accent">{t('app.annonces.nonLues', { count: recues.non_lues })}</Text> : null}
        <Groupe>
          {liste.map((a) => <LigneAnnonce key={a.id} annonce={a} onPress={() => router.push(`/annonce/${a.id}`)} />)}
        </Groupe>
      </ScrollView>
    </Ecran>
  );
}
