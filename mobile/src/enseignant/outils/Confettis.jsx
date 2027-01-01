// Rôle : quelques confettis après le tirage (MOB-30, avenant 1) : position, échelle et opacité, couleurs de la charte. Rien si le mouvement est réduit.
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { couleurs } from '../../../../shared/charte/index.js';
import { COURBE } from '../../ui/mouvement';

/** Même motif que le défilement : le chef a demandé ce jeu le 1er janvier, exception à la charte */
export const DUREE_CONFETTIS_MS = 800;

const TEINTES = [couleurs.jeu, couleurs.bleu, couleurs['bleu-clair'], couleurs['bleu-nuit']];
const PIECES = [
  { x: -36, chute: 52 },
  { x: -18, chute: 64 },
  { x: 8, chute: 48 },
  { x: 28, chute: 70 },
  { x: -8, chute: 58 },
  { x: 42, chute: 44 },
];

const Bloc = Animated.createAnimatedComponent(View);

function Piece({ piece, teinte, jouer }) {
  const avance = useSharedValue(jouer ? 0 : 1);
  useEffect(() => {
    avance.set(jouer ? withTiming(1, { duration: DUREE_CONFETTIS_MS, easing: Easing.bezier(...COURBE) }) : 1);
  }, [jouer, avance]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - avance.get(),
    transform: [
      { translateX: piece.x },
      { translateY: piece.chute * avance.get() },
      { scale: 0.95 + 0.05 * (1 - avance.get()) },
    ],
  }));
  return <Bloc style={[{ position: 'absolute', width: 8, height: 8, borderRadius: 2, backgroundColor: teinte }, style]} />;
}

/** `jouer` : le tirage vient de s'arrêter, et le mouvement n'est pas réduit */
export default function Confettis({ jouer }) {
  const reduire = useReducedMotion();
  if (!jouer || reduire) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 8, alignSelf: 'center', width: 96, height: 80 }}>
      {PIECES.map((piece, i) => <Piece key={piece.x} piece={piece} teinte={TEINTES[i % TEINTES.length]} jouer={jouer} />)}
    </View>
  );
}
