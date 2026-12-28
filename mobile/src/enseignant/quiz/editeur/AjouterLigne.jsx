// Rôle : « Ajouter une réponse », « Ajouter une paire »… : le bouton sous une liste de lignes (MOB-25, lot B).
import { Text } from 'react-native';
import Plus from 'lucide-react-native/icons/plus';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';

export default function AjouterLigne({ libelle, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} exterieur="self-start" className="min-h-12 flex-row items-center gap-2 pe-4 ps-3">
      <Icone de={Plus} taille={20} couleur={couleurs.accent} />
      <Text className="font-demi text-base text-accent">{libelle}</Text>
    </Appui>
  );
}
