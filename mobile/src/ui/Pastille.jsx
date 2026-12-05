import { Text, View } from 'react-native';
import { creerStyles, useTheme } from '../theme';
import { tonPastille } from './tons';

/**
 * Pastille d'état d'une séance (étude du style, § 5.2) : le libellé en petites capitales, la
 * couleur du statut sur son fond pâle (charte : statut-<clé> et statut-<clé>-fond). `live` (en
 * cours) et `next` (prochaine) prennent le vert de l'en-cours.
 */
export default function Pastille({ statut, libelle, style }) {
  const theme = useTheme();
  const styles = useStyles();
  const { texte, fond, bord } = tonPastille(theme, statut);
  return (
    <View style={[styles.pastille, { backgroundColor: fond, borderColor: bord }, style]}>
      <Text style={[styles.texte, { color: texte }]} maxFontSizeMultiplier={1.3}>{libelle}</Text>
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  pastille: { alignSelf: 'flex-start', paddingHorizontal: t.espaces.petit + 2, paddingVertical: 2, borderWidth: 1, borderRadius: t.rayons.pilule },
  texte: { fontFamily: t.polices.texteGras, fontSize: t.texte.legende, textTransform: 'uppercase', letterSpacing: 0.6 },
}));
