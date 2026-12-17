// Rôle : apparition d'un élément de liste (fondu, 12 px de montée) en cascade, au premier affichage de l'écran seulement ; mouvement réduit : rien.
import { useEffect, useState } from 'react';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { DECALAGE_PX, DUREE_APPARITION_MS, dejaJoue, delaiCascade, dureeTotaleCascade, marquerJoue } from './cascade';

/**
 * `cle` : l'écran (« planning », « accueil »…) ; `rang` : la place de l'élément dans la liste.
 * Le choix de jouer ou non est fait au montage : un élément qui arrive plus tard (autre jour,
 * autre page) apparaît tout de suite, un geste répété ne se fait pas attendre.
 */
export default function Apparition({ cle, rang = 0, className, children }) {
  const reduire = useReducedMotion();
  const [jouer] = useState(() => !dejaJoue(cle));
  const entree = jouer && !reduire
    ? FadeInDown.duration(DUREE_APPARITION_MS).delay(delaiCascade(rang)).withInitialValues({ opacity: 0, transform: [{ translateY: DECALAGE_PX }] })
    : undefined;
  return (
    <Animated.View entering={entree} className={className}>
      {children}
    </Animated.View>
  );
}

/** À appeler dans l'écran : la cascade est comptée comme jouée une fois les premiers éléments posés */
export function useCascade(cle, pret) {
  useEffect(() => {
    if (!pret) return undefined;
    const id = setTimeout(() => marquerJoue(cle), dureeTotaleCascade() + 60);
    return () => clearTimeout(id);
  }, [cle, pret]);
}
