import Animated from 'react-native-reanimated';
import Icone from './Icone';
import { useAnimationIcone } from './mouvement';

/**
 * Icône Lucide animée (étude du style, § 9) : `rebond` (onglet choisi), `sonne` (nouvelle alerte) ou
 * `apparition` (succès, état vide). L'animation se joue quand `declencheur` change et vaut vrai :
 * le nombre d'alertes, l'onglet actif, un succès. Immobile si le téléphone réduit les animations.
 */
export default function IconeVivante({ animation = 'rebond', declencheur = true, style, ...icone }) {
  const anime = useAnimationIcone(animation, declencheur);
  return (
    <Animated.View style={[anime, style]}>
      <Icone {...icone} />
    </Animated.View>
  );
}
