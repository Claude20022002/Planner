// Rôle : zone touchable du renouveau : à l'appui, l'échelle passe à 98 % en 120 ms ; rien si le mouvement
// est réduit. Le retour haptique est réservé aux actions principales. `style` et `children` peuvent être
// des fonctions de l'état d'appui, pour qu'un bouton change de couleur sans état supplémentaire.
import { useState } from 'react';
import { Pressable } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { toucher } from '../ui/haptique';
import { MOUVEMENT } from './jetons';

export default function Appui({ onPress, haptique = false, style, styleZone, children, ...props }) {
  const [presse, setPresse] = useState(false);
  const reduire = useReducedMotion();
  const appuyer = (evenement) => {
    if (haptique) toucher();
    onPress?.(evenement);
  };
  const styles = typeof style === 'function' ? style(presse) : style;
  return (
    <Pressable style={styleZone} onPress={appuyer} onPressIn={() => setPresse(true)} onPressOut={() => setPresse(false)} {...props}>
      <Animated.View
        style={[
          styles,
          {
            transform: [{ scale: presse && !reduire ? MOUVEMENT.appui : 1 }],
            transitionProperty: 'transform',
            transitionDuration: reduire ? 0 : MOUVEMENT.rapide,
          },
        ]}
      >
        {typeof children === 'function' ? children(presse) : children}
      </Animated.View>
    </Pressable>
  );
}
