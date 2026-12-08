import { useState } from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';
import { DUREE_RAPIDE } from '../theme';

const ECHELLE_APPUI = 0.97;

/**
 * Retour d'appui commun (skill `conception-mobile` § 3) : réduction à 97 % en 120 ms, sur `transform`
 * seul, et sans transition quand le mouvement est réduit. L'enfant reste un `Pressable` ordinaire,
 * avec ses rôles, ses libellés et son geste : la réduction ne remplace jamais l'action (RI-38, RI-40).
 */
export default function Appui({ style, conteneur, children, onPressIn, onPressOut, ...reste }) {
  const reduire = useReducedMotion();
  const [presse, setPresse] = useState(false);
  const appui = useAnimatedStyle(() => {
    const cible = presse ? ECHELLE_APPUI : 1;
    return { transform: [{ scale: reduire ? cible : withTiming(cible, { duration: DUREE_RAPIDE }) }] };
  });

  return (
    <Animated.View style={[conteneur, appui]}>
      <Pressable
        {...reste}
        style={style}
        onPressIn={(e) => {
          setPresse(true);
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          setPresse(false);
          onPressOut?.(e);
        }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
