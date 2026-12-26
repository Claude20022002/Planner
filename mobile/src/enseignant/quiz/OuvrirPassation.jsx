// Rôle : en tête d'un quiz, « Donner aux étudiants » (MOB-16 lot 6, MOB-25 lot A), ou la raison qui empêche de le donner.
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { classeSuivie } from './donner';
import { phraseNonPret } from './passation';

/** `groupe` : la classe d'où l'on vient, déjà cochée dans « Donner aux étudiants ». */
export default function OuvrirPassation({ quiz, groupe }) {
  const { t } = useTranslation();
  const router = useRouter();
  const raison = phraseNonPret(quiz, t);
  if (raison) return <Text className="mx-4 mb-3 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{raison}</Text>;
  return <BoutonEnvoi titre={t('app.quizProf.donner')} onPress={() => router.push({ pathname: '/quiz-enseignant/donner/[id]', params: { id: String(quiz.id_questionnaire), ...classeSuivie(groupe) } })} classe="mx-4 mb-3" />;
}
