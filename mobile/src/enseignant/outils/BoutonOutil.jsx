// Rôle : action secondaire d'un outil du prof (MOB-30), en bouton à filet : une seule forme dans les trois écrans.
import { Text } from 'react-native';
import Appui from '../../ui/Appui';

export default function BoutonOutil({ libelle, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} exterieur="self-center" className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
      <Text className="font-demi text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}
