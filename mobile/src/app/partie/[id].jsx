// Rôle : ouvre la partie de quiz citée par une alerte, ou dit qu'elle est terminée.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import Ecran, { Message } from '../../board/Ecran';
import { chargerPartiesQuiz } from '../../api/donnees';
import { ouvrirPartie } from '../../quiz/ouvrir';
import QuizFerme from '../../quiz/QuizFerme';
import useClassQuiz from '../../hooks/useClassQuiz';
import { QUIZ_DANS_L_APPLICATION } from '../../../../shared/fonctions.js';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import { Squelette } from '../../ui/Squelette';

export default function PartieDepuisAlerte() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const { id } = useLocalSearchParams();
  const [introuvable, setIntrouvable] = useState(false);
  const ouverte = useRef(false);
  const { pret, actif } = useClassQuiz();

  useEffect(() => {
    if (!pret || !actif || ouverte.current) return;
    ouverte.current = true;
    chargerPartiesQuiz()
      .then(async (parties) => {
        const partie = parties.find((p) => String(p.id) === String(id));
        if (!partie) return setIntrouvable(true);
        await ouvrirPartie({ router, partie, couleurs, remplacer: true });
        if (!QUIZ_DANS_L_APPLICATION) router.replace('/');
        return undefined;
      })
      .catch(() => setIntrouvable(true));
  }, [id, router, couleurs, pret, actif]);

  const fermer = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.jeux.enCours')} retour={fermer} espaces={false}>
      {pret && !actif ? (
        <QuizFerme />
      ) : introuvable ? (
        <View>
          <Message>{t('app.jeux.partieTerminee')}</Message>
          <Appui onPress={() => router.replace('/jeux')} accessibilityRole="button" className="min-h-12 items-center justify-center">
            <Text className="font-demi text-base text-accent">{t('app.activites.titre')}</Text>
          </Appui>
        </View>
      ) : (
        <View className="px-4 pt-8" accessible accessibilityRole="progressbar" accessibilityLabel={t('app.commun.chargement')}>
          <Squelette className="h-16 w-full" />
        </View>
      )}
    </Ecran>
  );
}
