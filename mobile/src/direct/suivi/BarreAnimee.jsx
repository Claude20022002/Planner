// Rôle : une barre qui se remplit jusqu'à sa part et suit les changements (MOB-25, lot B) ; posée d'un coup quand le téléphone demande moins de mouvement (RI-22).
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { COURBE, DUREE_LENTE_MS } from '../../ui/mouvement';

// Hors de NativeWind, qui perd le style fixe mêlé au style animé (verre/Feuille.jsx)
const Bloc = Animated.createAnimatedComponent(View);

export const partDe = (nombre, total) => (total > 0 ? Math.min(1, Math.max(0, nombre / total)) : 0);

/** `part` : de 0 à 1 ; `couleur` : celle de la barre ; `classe` : la hauteur et la place de la piste. Décorative : le nombre écrit à côté dit tout. */
export default function BarreAnimee({ part, couleur, classe = 'h-3' }) {
  const reduire = useReducedMotion();
  const largeur = useSharedValue(reduire ? part : 0);
  useEffect(() => {
    largeur.set(reduire ? part : withTiming(part, { duration: DUREE_LENTE_MS, easing: Easing.bezier(...COURBE) }));
  }, [part, reduire, largeur]);
  const style = useAnimatedStyle(() => ({ width: `${largeur.get() * 100}%` }));
  return (
    <View className={`overflow-hidden rounded-pilule bg-filet ${classe}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Bloc style={[{ height: '100%', borderRadius: 999, backgroundColor: couleur }, style]} />
    </View>
  );
}
