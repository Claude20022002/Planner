// Rôle : nuages de l'accueil des applications du site (frontend, DashboardLayout.jsx) repris en fond fixe d'Aujourd'hui et de la feuille Applications (chef, 13 déc.) ; décoratifs.
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { useTheme } from '../theme';

/**
 * Les nuages du site, en fractions de l'écran : centre (x, y), demi-largeur rx ; la hauteur suit la
 * largeur de l'écran comme sur un petit écran du site (6 % pour un nuage, 7 % pour un lobe), et le lobe
 * monte de 4 %. Plein jusqu'à `plein` du rayon, puis s'efface.
 */
export const NUAGES = [
  { x: 0.09, y: 0.27, rx: 0.17, lobe: false }, { x: 0.07, y: 0.27, rx: 0.08, lobe: true }, { x: 0.16, y: 0.27, rx: 0.06, lobe: true, hauteurNuage: true },
  { x: 0.91, y: 0.28, rx: 0.15, lobe: false }, { x: 0.88, y: 0.28, rx: 0.07, lobe: true },
  { x: 0.30, y: 0.55, rx: 0.16, lobe: false }, { x: 0.26, y: 0.55, rx: 0.08, lobe: true },
  { x: 0.71, y: 0.73, rx: 0.14, lobe: false }, { x: 0.75, y: 0.73, rx: 0.07, lobe: true },
  { x: 0.10, y: 0.87, rx: 0.16, lobe: false }, { x: 0.12, y: 0.87, rx: 0.08, lobe: true },
];

/**
 * Bleu nuit du logo, plus pâle qu'au site en clair (0,11 au lieu de 0,22) : à 0,22, un texte gris posé
 * au cœur d'un nuage tombait à 3,7:1 (mesure du 13 déc.) ; 0,11 est le plus fort qui garde 4,5:1.
 * En sombre, l'opacité du site (0,09) garde 8:1.
 */
export const OPACITE_NUAGES = { clair: 0.11, sombre: 0.09 };
const BLEU_NUIT = '#17395C';

/** Ellipse de chaque nuage en points, pour un écran de cette taille */
export const ellipses = (largeur, hauteur) => NUAGES.map((n) => ({
  cx: n.x * largeur,
  cy: n.y * hauteur - (n.lobe ? 0.04 * largeur : 0),
  rx: n.rx * largeur,
  ry: (n.lobe && !n.hauteurNuage ? 0.07 : 0.06) * largeur,
  plein: n.lobe ? 0.12 : 0.18,
}));

/** Fond fixe, derrière tout le contenu : caché au lecteur d'écran, insensible au toucher */
export default function Nuages() {
  const { sombre } = useTheme();
  const { width, height } = useWindowDimensions();
  const opacite = sombre ? OPACITE_NUAGES.sombre : OPACITE_NUAGES.clair;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height}>
        <Defs>
          {[0.12, 0.18].map((plein) => (
            <RadialGradient key={plein} id={`nuage-${plein}`} cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset={plein} stopColor={BLEU_NUIT} stopOpacity={opacite} />
              <Stop offset={1} stopColor={BLEU_NUIT} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        {ellipses(width, height).map((e) => (
          <Ellipse key={`${e.cx}-${e.cy}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={`url(#nuage-${e.plein})`} />
        ))}
      </Svg>
    </View>
  );
}
