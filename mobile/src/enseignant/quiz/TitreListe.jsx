// Rôle : titre d'une partie des écrans de quiz (MOB-25, lot A), lu comme un titre par le lecteur d'écran.
import { Text } from 'react-native';

export default function TitreListe({ children }) {
  return <Text className="px-4 pb-2 pt-6 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{children}</Text>;
}
