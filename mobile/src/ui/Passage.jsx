// Rôle : une étape prend la place d'une autre sans saut : fondu et 12 px de glissement, vers le haut en avançant, vers le bas en revenant. Mouvement réduit : tout de suite.
import Animated, { Easing, FadeInDown, FadeInUp, useReducedMotion } from 'react-native-reanimated';
import { DECALAGE_PX } from './cascade';
import { COURBE, DUREE_MS } from './mouvement';

/** `sens` : 'avant', 'retour', ou rien à l'ouverture de l'écran (aucun mouvement). À monter avec une clé par étape. */
export default function Passage({ sens, children }) {
  const reduire = useReducedMotion();
  const bouge = Boolean(sens) && !reduire;
  const entree = bouge
    ? (sens === 'retour' ? FadeInUp : FadeInDown)
      .duration(DUREE_MS)
      .easing(Easing.bezier(...COURBE))
      .withInitialValues({ opacity: 0, transform: [{ translateY: sens === 'retour' ? -DECALAGE_PX : DECALAGE_PX }] })
    : undefined;
  return <Animated.View entering={entree}>{children}</Animated.View>;
}
