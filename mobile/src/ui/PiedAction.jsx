// Rôle : l'action principale d'un écran, en bouton plein fixé sous la liste : elle reste à portée du pouce quelle que soit la longueur de la liste (RI-01, G7-2, G8-8).
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Appui from './Appui';

/** À poser après la liste défilante, dans Ecran : il prend sa hauteur, la liste garde le reste */
export default function PiedAction({ libelle, onPress }) {
  const margeBas = useSafeAreaInsets().bottom;
  return (
    <View className="border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
      <Appui onPress={onPress} haptique accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 items-center justify-center rounded-pilule bg-accent px-4">
        <Text className="text-center font-demi text-base text-sur-accent">{libelle}</Text>
      </Appui>
    </View>
  );
}
