// Rôle : l'action principale d'un écran, en bouton plein fixé sous la liste : elle reste à portée du pouce quelle que soit la longueur de la liste (RI-01, G7-2, G8-8).
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import Appui from './Appui';

/** À poser après la liste défilante, dans Ecran : il prend sa hauteur, la liste garde le reste. `envoi` : l'appel est parti ; `refus` : pourquoi le dernier n'a pas abouti. */
export default function PiedAction({ libelle, onPress, raison, envoi, refus }) {
  const margeBas = useSafeAreaInsets().bottom;
  return (
    <View className="border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
      {refus ? <Text className="pb-2 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
      {raison || envoi !== undefined ? <BoutonEnvoi titre={libelle} onPress={onPress} raison={raison} envoi={envoi} /> : (
        <Appui onPress={onPress} haptique accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
          <Text className="text-center font-demi text-base text-sur-accent">{libelle}</Text>
        </Appui>
      )}
    </View>
  );
}
