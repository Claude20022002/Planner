// Rôle : l'illustration des feuilles en fond de la carte de la séance (chef, 13 déc., après l'avenant 5) : en bas à droite, derrière le texte, assez pâle pour que le texte garde 4,5:1.
import { Image, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

const FEUILLES = require('../../assets/fond-applications.webp');

/**
 * Opacités maximales mesurées (13 déc.) : au-delà, un texte gris de la carte posé sur la feuille la plus
 * claire tombe sous 4,5:1 (0,16 sur la carte blanche, 0,18 sur la carte du mode sombre).
 */
export const OPACITE_FEUILLES_CARTE = { clair: 0.16, sombre: 0.18 };

/** Dans la carte (qui coupe ce qui dépasse) : décoratif, insensible au toucher, toujours de gauche à droite */
export default function FeuillesCarte() {
  const { sombre } = useTheme();
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { direction: 'ltr' }]}>
      <Image
        source={FEUILLES}
        resizeMode="contain"
        style={{ position: 'absolute', right: -24, bottom: -12, width: '75%', aspectRatio: 640 / 427, opacity: sombre ? OPACITE_FEUILLES_CARTE.sombre : OPACITE_FEUILLES_CARTE.clair }}
      />
    </View>
  );
}
