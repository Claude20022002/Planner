// Rôle : partie ClassQuiz dans l'application, sans page web.
import { useMemo } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { usePreventScreenCapture } from 'expo-screen-capture';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleMinus from 'lucide-react-native/icons/circle-minus';
import CircleX from 'lucide-react-native/icons/circle-x';
import Flag from 'lucide-react-native/icons/flag';
import Hourglass from 'lucide-react-native/icons/hourglass';
import Presentation from 'lucide-react-native/icons/presentation';
import Send from 'lucide-react-native/icons/send';
import UserCheck from 'lucide-react-native/icons/user-check';
import X from 'lucide-react-native/icons/x';
import { couleurs as jetons } from '../../../shared/charte/index.js';
import Ecran, { Message } from '../board/Ecran';
import useClassQuiz from '../hooks/useClassQuiz';
import QuestionPartie from '../quiz/QuestionPartie';
import QuizFerme from '../quiz/QuizFerme';
import { origineDe } from '../quiz/scan';
import { lireLienPartie, usePartie } from '../quiz/partie';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import { Squelette } from '../ui/Squelette';

/**
 * Partie ClassQuiz jouée dans l'application : l'étudiant rejoint la partie que son enseignant a
 * lancée, répond aux questions et voit son résultat. Les captures sont bloquées pendant la partie
 * et chaque passage en arrière-plan pendant une question est signalé (quiz/partie.js).
 */
export default function Quiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const { url, id, titre } = useLocalSearchParams();
  const { pret, actif, url: urlQuiz } = useClassQuiz();
  const origine = !pret ? undefined : actif ? origineDe(urlQuiz) : null;
  const lien = useMemo(() => (origine ? lireLienPartie(typeof url === 'string' ? url : '', origine) : null), [origine, url]);
  const sortir = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const fermer = (
    <BoutonEntete
      icone={X}
      libelle={t('app.commun.fermer')}
      onPress={() =>
        Alert.alert(t('app.quiz.quitter'), t('app.quiz.quitterAide'), [
          { text: t('app.quiz.rester'), style: 'cancel' },
          { text: t('app.commun.fermer'), style: 'destructive', onPress: sortir },
        ])
      }
    />
  );

  return (
    <Ecran titre={typeof titre === 'string' && titre ? titre : t('app.jeux.quiz')} retour={fermer} espaces={false}>
      {origine === undefined ? <Attente libelle={t('app.commun.chargement')} /> : null}
      {pret && !actif ? <QuizFerme /> : null}
      {actif && !lien ? <Message>{t('app.jeux.quizIndisponible')}</Message> : null}
      {lien ? <Partie origine={origine} lien={lien} idPartie={typeof id === 'string' ? id : null} /> : null}
    </Ecran>
  );
}

function Attente({ libelle }) {
  return (
    <View className="flex-1 items-center justify-center" accessibilityRole="progressbar" accessibilityLabel={libelle}>
      <Squelette className="h-16 w-16" rond />
    </View>
  );
}

function Partie({ origine, lien, idPartie }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  usePreventScreenCapture();
  const partie = usePartie({ origine, ...lien });
  const { etape } = partie;

  const panneau = (texte, detail, icone, couleur) => (
    <View className="flex-1 items-center justify-center gap-3 p-6">
      {icone ? <Icone de={icone} taille={56} couleur={couleur ?? couleurs.lettre} /> : null}
      <Text className="text-center font-gras text-2xl text-lettre" style={couleur ? { color: couleur } : undefined}>{texte}</Text>
      {detail ? <Text className="text-center font-texte text-base leading-6 text-lettre-attenuee">{detail}</Text> : null}
    </View>
  );

  return (
    <View className="flex-1">
      {!partie.connecte && !['connexion', 'fin', 'erreur'].includes(etape) ? (
        <Text className="py-1.5 text-center font-texte text-sm" style={{ backgroundColor: couleurs.reporte, color: jetons.blanc }}>{t('app.quiz.reconnexion')}</Text>
      ) : null}
      {etape === 'connexion' ? (
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Squelette className="h-16 w-16" rond />
          <Text className="text-center font-texte text-base text-lettre-attenuee">{t('app.quiz.connexion')}</Text>
        </View>
      ) : null}
      {etape === 'erreur' ? panneau(t(`app.quiz.erreurs.${partie.erreur}`), null, CircleAlert) : null}
      {etape === 'attente' ? panneau(t('app.quiz.inscrit', { pseudo: partie.pseudo }), t(partie.commencee ? 'app.quiz.regardezEcran' : 'app.quiz.attenteEnseignant'), UserCheck) : null}
      {etape === 'diapo' ? panneau(t('app.quiz.regardezEcran'), null, Presentation) : null}
      {etape === 'question' ? <QuestionPartie key={partie.question.index} question={partie.question} mode={partie.mode} finLe={partie.finLe} repondre={partie.repondre} tempsEcoule={partie.tempsEcoule} /> : null}
      {etape === 'envoyee' ? panneau(t(partie.tard ? 'app.quiz.tempsEcoule' : 'app.quiz.envoyee'), t('app.quiz.attenteResultats'), partie.tard ? Hourglass : Send) : null}
      {etape === 'resultat'
        ? !partie.resultat
          ? panneau(t('app.quiz.pasDeReponse'), null, CircleMinus)
          : partie.resultat.juste
            ? panneau(t('app.quiz.juste'), t('app.quiz.points', { points: partie.resultat.points }), CircleCheck, couleurs.enCours)
            : panneau(t('app.quiz.faux'), null, CircleX, couleurs.annule)
        : null}
      {etape === 'fin' ? (
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Icone de={Flag} taille={56} couleur={couleurs.lettre} />
          <Text className="text-center font-gras text-2xl text-lettre">{t('app.quiz.fin')}</Text>
          <Text className="text-center font-texte text-base leading-6 text-lettre-attenuee">{t('app.quiz.bilan', { points: partie.bilan.points, count: partie.bilan.bonnes })}</Text>
          {idPartie ? (
            <Appui onPress={() => router.replace({ pathname: '/resultats/[id]', params: { id: idPartie } })} accessibilityRole="button" className="mt-2 min-h-12 items-center justify-center self-stretch rounded-pilule bg-accent px-4">
              <Text className="font-gras text-lg text-sur-accent">{t('app.quiz.classement')}</Text>
            </Appui>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
