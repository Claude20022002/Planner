// Rôle : un nombre de la roue, qui rapetisse et pâlit en s'éloignant du centre, comme sur un cylindre ; il suit le doigt sur le fil de l'interface.
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { ECHELLE_MAX, ESPACE_UNITE, LARGEUR_NOMBRE } from './mesuresRoue';

// Angle entre deux crans, en radians : au-delà du deuxième voisin, le nombre a disparu
const ANGLE = 0.42;
const PALEUR = 0.4;
const RETRECI = 0.1;

/** `position` : défilement de la roue, en points (valeur partagée) ; `reduire` : animations réduites, les voisins gardent leur taille */
function Cran({ n, index, texte, position, hauteur, echelle, largeurUnite, reduire, onChoisir }) {
  const style = useAnimatedStyle(() => {
    const ecart = index - position.get() / hauteur;
    const distance = Math.min(3, Math.abs(ecart));
    const opacity = Math.max(0, 1 - PALEUR * distance);
    if (reduire) return { opacity };
    const sens = ecart < 0 ? -1 : 1;
    return {
      opacity,
      transform: [
        { translateY: sens * hauteur * (Math.sin(distance * ANGLE) / ANGLE - distance) },
        { scale: 1 - RETRECI * distance },
        { scaleY: Math.cos(distance * ANGLE) },
      ],
    };
  });
  return (
    <Pressable onPress={() => onChoisir(n)} className="flex-row items-center justify-center" style={{ height: hauteur }}>
      <Animated.View style={[{ width: LARGEUR_NOMBRE * echelle, alignItems: largeurUnite ? 'flex-end' : 'center' }, style]}>
        <Text className="font-texte text-lettre" style={{ fontSize: 24, fontVariant: ['tabular-nums'] }} numberOfLines={1} maxFontSizeMultiplier={ECHELLE_MAX}>{texte}</Text>
      </Animated.View>
      {largeurUnite ? <View style={{ width: (ESPACE_UNITE + largeurUnite) * echelle }} /> : null}
    </Pressable>
  );
}

export default memo(Cran);
