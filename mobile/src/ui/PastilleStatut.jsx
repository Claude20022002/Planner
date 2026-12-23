// Rôle : pastille de statut. Le texte porte le sens ; la capsule ne fait que le regrouper.
import { Text, View } from 'react-native';

/** `children` : le libellé déjà traduit (« Validé », « À justifier »). */
export default function PastilleStatut({ children }) {
  if (!children) return null;
  return (
    <View className="self-start rounded-pilule bg-fond px-2 py-1">
      <Text className="font-demi text-sm text-lettre">{children}</Text>
    </View>
  );
}
