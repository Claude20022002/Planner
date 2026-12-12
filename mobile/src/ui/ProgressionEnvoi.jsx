// Rôle : avancée d'un envoi de fichier (leçon L6) : la barre, le pourcentage écrit, et « Arrêter » quand l'envoi dure.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Appui from './Appui';

/** `pourcent` : null tant que l'envoi est trop court pour être suivi ; `onArreter` : absent tant qu’il ne dure pas. Tout est parti : il n’y a plus rien à arrêter */
export default function ProgressionEnvoi({ pourcent, onArreter }) {
  const { t } = useTranslation();
  if (pourcent === null) return null;
  return (
    <View className="gap-3">
      <View accessible accessibilityRole="progressbar" accessibilityLabel={t('app.envoi.enCours')} accessibilityValue={{ min: 0, max: 100, now: pourcent }} className="gap-2">
        <View className="h-2 overflow-hidden rounded-pilule bg-filet">
          <View className="h-2 bg-accent" style={{ width: `${pourcent}%` }} />
        </View>
        <Text className="font-texte text-sm text-lettre">{t('app.envoi.progression', { pourcent })}</Text>
      </View>
      {onArreter && pourcent < 100 ? (
        <Appui onPress={onArreter} accessibilityRole="button" accessibilityLabel={t('app.envoi.arreter')} className="min-h-12 items-center justify-center rounded-pilule border border-bord px-4">
          <Text className="font-demi text-base text-lettre">{t('app.envoi.arreter')}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
