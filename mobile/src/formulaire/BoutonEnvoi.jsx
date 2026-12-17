// Rôle : bouton principal d'un formulaire : l'attente se montre dans le bouton, et il n'est grisé qu'avec sa raison écrite dessous (RI-34, leçons L5 et L6).
import { ActivityIndicator, Text, View } from 'react-native';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';

/** `envoi` : l'appel est parti ; `raison` : pourquoi le bouton ne peut pas servir. Sans raison, il reste actif. */
export default function BoutonEnvoi({ titre, onPress, envoi = false, raison = '', classe = '' }) {
  const { couleurs } = useTheme();
  const bloque = Boolean(raison) && !envoi;
  return (
    <View className={`gap-2 ${classe}`}>
      <Appui
        onPress={onPress}
        disabled={envoi || bloque}
        haptique
        accessibilityRole="button"
        accessibilityLabel={titre}
        accessibilityHint={raison || undefined}
        accessibilityState={{ busy: envoi, disabled: envoi || bloque }}
        className={`min-h-12 items-center justify-center rounded-pilule px-4 ${bloque ? 'bg-filet' : 'bg-accent'}`}
      >
        {envoi ? <ActivityIndicator color={couleurs.surAccent} /> : <Text className={`font-demi text-base ${bloque ? 'text-lettre' : 'text-sur-accent'}`}>{titre}</Text>}
      </Appui>
      {bloque ? <Text className="font-texte text-sm leading-5 text-lettre" accessibilityLiveRegion="polite">{raison}</Text> : null}
    </View>
  );
}
