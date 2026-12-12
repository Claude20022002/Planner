import { StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { useTheme } from '../theme';
import Appui from './Appui';
import { CIBLE, ESPACE, RAYON, TAILLES, useStyleA, useTailleIcone } from './style';

/**
 * Champ de recherche de la version A (A26 du plan mob-version-a.md, § 4.4) : une loupe, le champ
 * avec son libellé lu par le lecteur d'écran, et, dès qu'il y a du texte, une croix qui l'efface
 * (cible de 48 × 48). Le texte grandit avec celui du téléphone, jusqu'à 200 % ; le début et la fin
 * suivent le sens de la langue (RI-42).
 */
export default function Recherche({ valeur, onChange, libelle }) {
  const { t } = useTranslation();
  const { palette } = useStyleA();
  const { polices } = useTheme();
  const taille = useTailleIcone();
  return (
    <View style={[styles.champ, { backgroundColor: palette.surface, borderColor: palette.filet }]}>
      <Search size={taille} color={palette.texteAttenue} />
      <TextInput
        value={valeur}
        onChangeText={onChange}
        placeholder={libelle}
        placeholderTextColor={palette.texteAttenue}
        accessibilityLabel={libelle}
        returnKeyType="search"
        autoCorrect={false}
        maxFontSizeMultiplier={2}
        style={[styles.saisie, { color: palette.texte, fontFamily: polices.texte, fontSize: TAILLES.texte }]}
      />
      {valeur ? (
        <Appui onPress={() => onChange('')} accessibilityLabel={t('a.recherche.effacer')} style={styles.effacer}>
          <X size={taille} color={palette.texteAttenue} />
        </Appui>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  champ: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.s, minHeight: CIBLE, paddingStart: ESPACE.m, borderWidth: 1, borderRadius: RAYON.pilule },
  saisie: { flex: 1, paddingVertical: ESPACE.s, textAlign: 'auto' },
  effacer: { alignItems: 'center', justifyContent: 'center' },
});
