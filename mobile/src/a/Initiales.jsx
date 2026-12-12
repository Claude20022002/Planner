import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme';
import { RAYON, TAILLES, useStyleA } from './style';

/**
 * Initiales de la version A (§ 4.4) : celles de l'étudiant dans un rond d'accent plein (A25, Moi),
 * celles d'un cours dans un carré d'accent atténué (A24, Mes cours). Toujours à côté du nom en
 * entier : le lecteur d'écran les saute (le nom est lu à côté). La pastille grandit avec le texte
 * du téléphone, jusqu'à 200 % ; moins dans une liste (`echelleMax`), pour laisser la place au nom.
 * `fond` et `lettres` remplacent les couleurs d'accent (Mes cours : teinte de la couleur du cours, A21).
 */

// Petits mots qui ne font pas d'initiale (« Histoire de l'art » → HA)
const PETITS_MOTS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'à', 'au', 'aux', 'en', 'd', 'l', 'pour', 'par', 'sur', 'avec', 'dans', 'of', 'the', 'and', 'to', 'for', 'with', 'in', 'on']);

/** Deux initiales au plus, en capitales : « Anglais général » → « AG », « Algèbre 1 » → « A1 » */
export const initiales = (...parties) => {
  const mots = parties
    .filter(Boolean)
    .join(' ')
    .split(/[\s'’\-–]+/)
    .filter((m) => m && !PETITS_MOTS.has(m.toLowerCase()));
  return mots
    .slice(0, 2)
    .map((m) => m.charAt(0).toLocaleUpperCase())
    .join('');
};

export default function Initiales({ texte, forme = 'rond', base = TAILLES.titreCarte, echelleMax = 2, fond, lettres }) {
  const { palette } = useStyleA();
  const { polices } = useTheme();
  const echelle = Math.min(Math.max(useWindowDimensions().fontScale, 1), echelleMax);
  const cote = Math.round(base * 2.4 * echelle);
  const rond = forme === 'rond';
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.pastille, { width: cote, height: cote, borderRadius: rond ? RAYON.pilule : RAYON.petit, backgroundColor: fond ?? (rond ? palette.accent : palette.fondMoment) }]}
    >
      <Text style={{ color: lettres ?? (rond ? palette.surAccent : palette.accent), fontFamily: polices.texteGras, fontSize: base }} allowFontScaling maxFontSizeMultiplier={echelleMax}>
        {texte}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pastille: { alignItems: 'center', justifyContent: 'center' },
});
