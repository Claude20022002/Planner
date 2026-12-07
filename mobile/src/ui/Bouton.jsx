import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { CIBLE_TACTILE, creerStyles, useTheme } from '../theme';
import Icone from './Icone';
import { useEnfoncement } from './mouvement';
import { couleursBouton } from './tons';

/**
 * Bouton en pilule, comme sur le site (étude du style, § 5.2) : `principal` (fond d'action),
 * `secondaire` (contour fin) ou `discret` (texte seul). Une icône Lucide au besoin, un état de
 * chargement, et l'enfoncement à l'appui. Zone tactile de 48 px au moins.
 */
export default function Bouton({ titre, onPress, variante = 'principal', icone, chargement = false, desactive = false, compact = false, style, accessibilityLabel }) {
  const theme = useTheme();
  const styles = useStyles();
  const enfoncement = useEnfoncement();
  const { fond, texte, bord } = couleursBouton(theme, variante);
  const inactif = desactive || chargement;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={enfoncement.onPressIn}
      onPressOut={enfoncement.onPressOut}
      disabled={inactif}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titre}
      accessibilityState={{ disabled: inactif, busy: chargement }}
      style={[styles.cible, style]}
    >
      <Animated.View style={[styles.bouton, compact && styles.compact, { backgroundColor: fond, borderColor: bord }, desactive && styles.desactive, enfoncement.style]}>
        {chargement ? (
          <ActivityIndicator color={texte} />
        ) : (
          <View style={styles.contenu}>
            {icone ? <Icone nom={icone} taille={compact ? 16 : 20} couleur={texte} /> : null}
            <Text style={[styles.texte, compact && styles.texteCompact, { color: texte }]} maxFontSizeMultiplier={1.4}>{titre}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const useStyles = creerStyles((t) => ({
  cible: { minHeight: CIBLE_TACTILE, justifyContent: 'center' },
  bouton: { minHeight: CIBLE_TACTILE, paddingHorizontal: t.espaces.large, borderRadius: t.rayons.pilule, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  compact: { minHeight: 32, paddingHorizontal: t.espaces.moyen },
  contenu: { flexDirection: 'row', alignItems: 'center', gap: t.espaces.petit },
  texte: { fontFamily: t.polices.texteGras, fontSize: t.texte.texte },
  texteCompact: { fontSize: t.texte.petit },
  desactive: { opacity: 0.5 },
}));
