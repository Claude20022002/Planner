import { useEffect } from 'react';
import { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOUVEMENT } from '../theme';

/**
 * Le mouvement de l'étude du style (§ 5.4) : la courbe et les trois durées de la charte, sur le fil
 * de l'interface (Reanimated), en n'animant que transform et opacity. Si le téléphone demande de
 * réduire les animations, rien ne bouge.
 */

export const courbe = Easing.bezier(...MOUVEMENT.courbe);

/** Animations d'une icône vivante, de 0 (départ) à 1 (repos) ; portées de lucide-animated */
export const ANIMATIONS = {
  // Petit rebond : l'onglet qu'on vient de choisir
  rebond: { duree: MOUVEMENT.lente, style: (v) => { 'worklet'; return { transform: [{ scale: interpolate(v, [0, 0.4, 1], [1, 1.2, 1]) }] }; } },
  // La cloche sonne : une nouvelle alerte
  sonne: {
    duree: MOUVEMENT.lente * 2,
    style: (v) => { 'worklet'; return { transformOrigin: 'top', transform: [{ rotate: `${interpolate(v, [0, 0.2, 0.4, 0.6, 0.8, 1], [0, -16, 13, -8, 4, 0])}deg` }] }; },
  },
  // Apparition : la coche d'un succès, l'icône d'un état vide
  apparition: { duree: MOUVEMENT.lente, style: (v) => { 'worklet'; return { opacity: v, transform: [{ scale: interpolate(v, [0, 1], [0.6, 1]) }] }; } },
};

/** Style animé qui rejoue `animation` chaque fois que `declencheur` change (et vaut vrai) */
export function useAnimationIcone(animation, declencheur) {
  const reduire = useReducedMotion();
  const { duree, style } = ANIMATIONS[animation] ?? ANIMATIONS.rebond;
  const v = useSharedValue(1);
  useEffect(() => {
    if (reduire || !declencheur) return;
    v.value = 0;
    v.value = withTiming(1, { duration: duree, easing: courbe });
  }, [declencheur, reduire, duree, v]);
  return useAnimatedStyle(() => style(v.value));
}

/** Enfoncement à l'appui (échelle 0,97 en 120 ms) : le style et les deux gestes du Pressable */
export function useEnfoncement() {
  const reduire = useReducedMotion();
  const echelle = useSharedValue(1);
  const aller = (cible) => {
    if (!reduire) echelle.value = withTiming(cible, { duration: MOUVEMENT.rapide, easing: courbe });
  };
  const style = useAnimatedStyle(() => ({ transform: [{ scale: echelle.value }] }));
  return { style, onPressIn: () => aller(0.97), onPressOut: () => aller(1) };
}
