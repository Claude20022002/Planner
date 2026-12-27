// Rôle : la correction d'une question en direct, vue par l'enseignant (MOB-25, lot B) : la part de bonnes réponses, la répartition ou le nuage, la réponse attendue et l'explication.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../theme';
import BarreAnimee, { partDe } from './BarreAnimee';
import Barres from './Barres';
import Nuage from './Nuage';

/** La réponse attendue en toutes lettres, pour les types que les barres ne montrent pas. */
export const attendueDe = (question, bonne) => {
  if (question.type === 'reponse_courte') return (bonne ?? []).join(', ');
  if (question.type === 'numerique') return [String(bonne?.valeur ?? '').replace('.', ','), bonne?.unite].filter(Boolean).join(' ');
  if (question.type === 'ordre') {
    const textes = new Map((question.elements ?? []).map((e) => [e.id, e.texte]));
    return (bonne ?? []).map((id, i) => `${i + 1}. ${textes.get(id) ?? ''}`).join('\n');
  }
  return '';
};

export default function EtapeCorrection({ vue }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const { question, correction, reponses_recues: total = 0 } = vue;
  const phrase = t('app.pilotage.justes', { count: correction.justes, total });
  const attendue = attendueDe(question, correction.bonne_reponse);
  return (
    <View className="gap-4 rounded-carte bg-cellule p-4">
      <View className="gap-1" accessible accessibilityLabel={phrase}>
        <Text className="font-demi text-base text-lettre">{phrase}</Text>
        <BarreAnimee part={partDe(correction.justes, total)} couleur={couleurs.enCours} />
      </View>
      {correction.repartition ? <Barres question={question} repartition={correction.repartition} bonneReponse={correction.bonne_reponse} total={total} /> : null}
      {correction.nuage?.length ? <Nuage nuage={correction.nuage} /> : null}
      {attendue ? <Text className="font-demi text-base leading-6 text-lettre">{question.type === 'ordre' ? attendue : t('app.pilotage.attendue', { reponse: attendue })}</Text> : null}
      {correction.explication ? <Text className="font-texte text-base leading-6 text-lettre">{correction.explication}</Text> : null}
    </View>
  );
}
