// Rôle : zone touchable du kit : réduction à 97 % en 120 ms à l'appui, haptique léger en option ; rien d'autre (avenant 2, § 5).
import { useState } from 'react';
import { Pressable } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { mouvement } from '../../../shared/charte/index.js';
import { toucher } from './haptique';

const DUREE = parseFloat(mouvement['duree-rapide']);

/** `haptique` : seulement pour une action principale ; `className` : la mise en page de la zone (NativeWind) ; `exterieur` : la place de la zone dans son parent (ex. `flex-1` dans une rangée) */
export default function Appui({ onPress, haptique = false, className, exterieur, style, children, ...props }) {
  const [presse, setPresse] = useState(false);
  const reduire = useReducedMotion();
  const appuyer = (evenement) => {
    if (haptique) toucher();
    onPress?.(evenement);
  };
  return (
    <Pressable className={exterieur} onPress={appuyer} onPressIn={() => setPresse(true)} onPressOut={() => setPresse(false)} {...props}>
      <Animated.View
        className={className}
        style={[style, { transform: [{ scale: presse && !reduire ? 0.97 : 1 }], transitionProperty: 'transform', transitionDuration: reduire ? 0 : DUREE }]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
