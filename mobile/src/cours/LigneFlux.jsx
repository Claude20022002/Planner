// Rôle : une ligne du Flux (support, lien ou document) : partagée par le Flux de l'élève et le Fil de l'enseignant (MOB-16, lot 1a).
import { Text, View } from 'react-native';
import FileText from 'lucide-react-native/icons/file-text';
import Library from 'lucide-react-native/icons/library';
import Link from 'lucide-react-native/icons/link';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { dateCourte } from '../etudes/format';

const ICONES = { support: FileText, lien: Link, document: Library };

/** Une nouveauté : l'icône de son genre, son titre, son genre et sa date */
export default function LigneFlux({ element, tx, langue, onPress }) {
  const { couleurs } = useTheme();
  const quand = tx.le.replace('{{genre}}', tx[element.genre]).replace('{{date}}', dateCourte(new Date(element.date).toISOString(), langue));
  const detail = element.groupe ? `${quand}, ${element.groupe}` : quand;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={`${element.titre}. ${detail}`} className="min-h-16 flex-row items-center gap-3 rounded-carte bg-cellule px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
        <Icone de={ICONES[element.genre]} taille={20} couleur={couleurs.accent} />
      </View>
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={3}>{element.titre}</Text>
        <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{detail}</Text>
      </View>
    </Appui>
  );
}
