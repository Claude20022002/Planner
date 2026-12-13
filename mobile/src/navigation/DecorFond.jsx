// Rôle : décor de l'accueil du site repris sur le mobile (avenant 5, § 3.4) : l'horloge de la marque en bas à gauche, l'illustration des feuilles en bas à droite ; décoratif, après le contenu.
import { Image, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme';

const HORLOGE = require('../../assets/fond-horloge.png');
const FEUILLES = require('../../assets/fond-applications.webp');

/** Opacités du site (frontend/src/components/applications/DecorApplications.jsx) */
export const OPACITES = { horloge: 0.09, feuillesClair: 0.72, feuillesSombre: 0.32 };
/** Rapport largeur sur hauteur de l'illustration (640 × 427) */
const RAPPORT_FEUILLES = 640 / 427;

/** Tailles du site sur un petit écran : l'horloge à 20 % de la largeur (64 à 96 px), les feuilles à 48 % (192 px au plus) */
export const taillesDecor = (largeur) => ({
  horloge: Math.min(Math.max(largeur * 0.2, 64), 96),
  feuilles: Math.min(largeur * 0.48, 192),
});

/**
 * Posé à la fin du contenu qui défile, comme sur le site, et jamais sous un texte : aux opacités du site,
 * un texte gris sur les feuilles tombait à 1,3:1 en clair (mesure du 13 déc.). Caché au lecteur d'écran,
 * insensible au toucher, toujours de gauche à droite.
 */
export default function DecorFond() {
  const { sombre } = useTheme();
  const { width } = useWindowDimensions();
  const tailles = taillesDecor(width);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ direction: 'ltr', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, paddingHorizontal: 16, paddingTop: 24, paddingBottom: 16 }}
    >
      <Image source={HORLOGE} style={{ width: tailles.horloge, height: tailles.horloge, opacity: OPACITES.horloge }} />
      <Image
        source={FEUILLES}
        style={{ width: tailles.feuilles, height: tailles.feuilles / RAPPORT_FEUILLES, opacity: sombre ? OPACITES.feuillesSombre : OPACITES.feuillesClair }}
      />
    </View>
  );
}
