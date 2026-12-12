import { View, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme';
import { couleurCours } from './couleurCours';
import { RAYON, TAILLES } from './style';

/**
 * Point de couleur d'un cours (A21) avant son nom : décoratif, le lecteur d'écran le saute (le nom
 * est lu à côté). Il grandit avec le texte du téléphone et se place au milieu de la première ligne
 * du texte voisin (`base` : sa taille de police), même quand le nom passe sur plusieurs lignes.
 */
export default function PointCours({ code, base = TAILLES.titreCarte }) {
  const theme = useTheme();
  const echelle = Math.min(Math.max(useWindowDimensions().fontScale, 1), 2);
  const cote = Math.round(10 * echelle);
  const ligne = base * echelle * 1.25;
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ width: cote, height: cote, borderRadius: RAYON.pilule, backgroundColor: couleurCours(code, theme), marginTop: Math.max(0, Math.round((ligne - cote) / 2)) }}
    />
  );
}
