// Rôle : ligne d'une rubrique (Études, Ressources) : icône, titre, phrase d'aide, chevron ; toute la ligne se touche. Se pose dans un Groupe, qui porte le fond et les filets.
import { Text, View } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';

/** `icone` : composant Lucide ; `aide` : une phrase qui dit ce qu'on y trouve */
export default function LigneMenu({ icone, titre, aide, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={aide ? `${titre}. ${aide}` : titre} className="flex-row items-center gap-4 px-4 py-3 min-h-[64px]">
      <View className="w-10 h-10 rounded-pilule bg-fond items-center justify-center">
        <Icone de={icone} couleur={couleurs.accent} />
      </View>
      <View className="flex-1">
        <Text className="text-lettre font-demi text-base">{titre}</Text>
        {aide ? <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">{aide}</Text> : null}
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}
