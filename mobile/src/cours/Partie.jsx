// Rôle : une partie de la page d'un cours (MOB-24) : son titre, puis ses lignes dans un seul bloc ; et le chevron des lignes qui s'ouvrent.
import { I18nManager, Text, View } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useTheme } from '../theme';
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

export default function Partie({ titre, children }) {
  return (
    <View className="pt-6">
      <Text className="px-4 pb-2 font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text>
      <Groupe>{children}</Groupe>
    </View>
  );
}
