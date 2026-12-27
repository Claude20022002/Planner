// Rôle : une partie de la page d'un cours (MOB-24) : son titre, puis ses lignes dans un seul bloc ; et la ligne commune, avec son chevron quand elle s'ouvre.
import { I18nManager, Text, View } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Groupe from '../ui/Groupe';
import Icone from '../ui/Icone';

/** Chevron de fin de ligne, retourné de droite à gauche */
export function Chevron() {
  const { couleurs } = useTheme();
  return (
    <View style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </View>
  );
}

/** `details` : lignes de texte sous le titre ; `aide` : ce qu'ouvre la ligne, pour le lecteur d'écran */
export function LignePartie({ titre, details = [], aide, onPress }) {
  const lignes = details.filter(Boolean);
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={[titre, ...lignes].join(', ')} accessibilityHint={aide} className="min-h-16 flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{titre}</Text>
        {lignes.map((ligne) => <Text key={ligne} className="font-texte text-sm text-lettre-attenuee">{ligne}</Text>)}
      </View>
      <Chevron />
    </Appui>
  );
}

export default function Partie({ titre, children }) {
  return (
    <View className="pt-6">
      <Text className="px-4 pb-2 font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text>
      <Groupe>{children}</Groupe>
    </View>
  );
}
