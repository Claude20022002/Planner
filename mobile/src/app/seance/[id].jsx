// Rôle : détail d'un cours (avenant 2, § 9) : la séance touchée, puis ce qui dépend du cours (à rendre, supports, questions de classe).
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran, { Message } from '../../board/Ecran';
import { lireCache } from '../../cache';
import BlocAFaire from '../../seance/BlocAFaire';
import BlocQuestions from '../../seance/BlocQuestions';
import BlocSupports from '../../seance/BlocSupports';
import EnteteSeance from '../../seance/EnteteSeance';
import InfosSeance from '../../seance/InfosSeance';
import { classeDeLaSeance, retrouverSeance } from '../../seance/donnees';
import { cleSemaine, lundiDe } from '../../semaine/prechargement';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

/**
 * Ouvert depuis Aujourd'hui ou le Planning (`/seance/<id>?date=AAAA-MM-JJ`). La séance s'affiche tout de
 * suite (celle qu'on vient de toucher, ou la copie de sa semaine) ; chaque bloc du cours charge seul.
 */
export default function DetailSeance() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  const { id, date } = useLocalSearchParams();
  // undefined : en cours de lecture (instantané) ; null : introuvable
  const [seance, setSeance] = useState(undefined);
  const [misAJour, setMisAJour] = useState(null);

  useEffect(() => {
    let fini = false;
    retrouverSeance(id, date).then(
      (s) => !fini && setSeance(s),
      () => !fini && setSeance(null)
    );
    return () => {
      fini = true;
    };
  }, [id, date]);

  // Hors ligne : heure de la copie de la semaine (MOB-06)
  useEffect(() => {
    let fini = false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date ?? ''))) return undefined;
    (async () => {
      try {
        if ((await Network.getNetworkStateAsync()).isConnected) return;
        const cache = await lireCache(cleSemaine(lundiDe(new Date(`${date}T12:00:00`))));
        if (!fini && cache?.le) setMisAJour(cache.le);
      } catch {
        // l'heure manque, la séance s'affiche quand même
      }
    })();
    return () => {
      fini = true;
    };
  }, [date]);

  const classe = seance ? classeDeLaSeance(seance) : null;
  const retour = (
    <Appui onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button" accessibilityLabel={t('app.commun.retour')} className="w-12 h-12 items-center justify-center">
      <Icone de={ArrowLeft} couleur={couleurs.surCadre} />
    </Appui>
  );

  return (
    <Ecran titre={seance?.courseCode || t('app.seance.titre')} droite={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas + 24 }}>
        {seance === null ? <Message>{t('app.seance.introuvable')}</Message> : null}
        {seance ? (
          <>
            <EnteteSeance seance={seance} />
            <InfosSeance seance={seance} misAJour={misAJour} />
            <BlocAFaire idCours={classe?.idCours} />
            {classe ? <BlocSupports classe={classe} nomCours={seance.course} code={seance.courseCode} /> : null}
            {classe ? <BlocQuestions classe={classe} nomCours={seance.course} code={seance.courseCode} /> : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
