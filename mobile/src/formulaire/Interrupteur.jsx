// Rôle : une ligne « oui ou non » d'un formulaire : la phrase, l'interrupteur, et l'erreur en dessous quand l'accord manque.
import { Switch, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { SousChamp } from './ChampTexte';

export default function Interrupteur({ libelle, valeur, onChanger, erreur, surPlace }) {
  const { couleurs } = useTheme();
  return (
    <View className="gap-1" onLayout={surPlace}>
      <View className="min-h-12 flex-row items-center justify-between gap-3">
        <Text className="flex-1 font-texte text-base leading-6 text-lettre">{libelle}</Text>
        <Switch value={valeur} onValueChange={onChanger} trackColor={{ true: couleurs.accent, false: couleurs.filet }} accessibilityLabel={libelle} accessibilityHint={erreur} />
      </View>
      <SousChamp erreur={erreur} />
    </View>
  );
}
