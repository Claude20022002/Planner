import { Pressable } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { CIBLE, COURBE, DUREE } from './style';

/**
 * Surface touchable de la version A (plan, § 4.3) : à l'appui, réduction à 97 % et léger fondu,
 * en `duree-rapide` (120 ms) sur la courbe de la charte, sans délai. Mouvement réduit : pas de
 * réduction, seulement le fondu, sans transition (RI-22). Rien ne dépend d'un survol (RI-38).
 * La zone tactile fait au moins 48 × 48 (CIBLE_TACTILE de theme.js).
 */

const PressableAnime = Animated.createAnimatedComponent(Pressable);
const COURBE_A = Easing.bezier(...COURBE);

export default function Appui({ style, children, onPress, desactive = false, accessibilityRole = 'button', accessibilityState, ...reste }) {
  const reduire = useReducedMotion();
  const appui = useSharedValue(0);

  const anime = useAnimatedStyle(() => ({
    opacity: 1 - 0.12 * appui.value,
    transform: [{ scale: reduire ? 1 : 1 - 0.03 * appui.value }],
  }));

  const vers = (valeur) => {
    appui.value = reduire ? valeur : withTiming(valeur, { duration: DUREE.rapide, easing: COURBE_A });
  };

  return (
    <PressableAnime
      onPress={desactive ? undefined : onPress}
      onPressIn={() => vers(1)}
      onPressOut={() => vers(0)}
      disabled={desactive}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: desactive, ...accessibilityState }}
      style={[{ minHeight: CIBLE, minWidth: CIBLE }, style, anime]}
      {...reste}
    >
      {children}
    </PressableAnime>
  );
}
