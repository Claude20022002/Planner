// Rôle : avertissement d'une préparation hors ligne après redémarrage (MOB-08) : nouvelles coches
// provisoires et reprise en ligne proposée.
import { Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';

export default function BandeauProvisoire({ tx, onReprendre }) {
  const { couleurs } = useTheme();
  return (
    <View
      className="mx-4 mt-3 gap-2 rounded-petit bg-cellule p-3"
      style={{ borderStartWidth: 4, borderStartColor: couleurs.reporte }}
      accessibilityRole="alert"
    >
      <Text className="font-texte text-sm leading-5 text-lettre">{tx.horsLigne.provisoires}</Text>
      <Appui
        onPress={onReprendre}
        className="min-h-12 items-center justify-center rounded-petit border border-filet bg-fond px-4"
        accessibilityRole="button"
        accessibilityLabel={tx.horsLigne.reprendreEnLigne}
      >
        <Text className="font-demi text-sm text-lettre">{tx.horsLigne.reprendreEnLigne}</Text>
      </Appui>
    </View>
  );
}
