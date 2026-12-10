import { I18nManager, StyleSheet, Text, View } from 'react-native';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Appui from './Appui';
import { ESPACE, RAYON, useStyleA, useTailleIcone } from './style';

/**
 * Ligne d'une liste de la version A (Moi, Réglages) : sur la surface du thème, sans bordure,
 * une icône Lucide qui accompagne toujours son libellé (RI-05), une précision en petit dessous,
 * et au bout ce qui suit : un chevron pour une page (inversé de droite à gauche, RI-42), ou
 * `fin` (un interrupteur, une valeur). Touchable si elle reçoit `onPress` (48 × 48 au moins).
 * `Groupe` serre des lignes qui vont ensemble (RI-02) ; l'espace sépare les groupes.
 */
export default function Ligne({ icone: Icone, libelle, detail, onPress, fin, accessibilityLabel, accessibilityHint }) {
  const { palette, textes } = useStyleA();
  const taille = useTailleIcone();
  const Chevron = I18nManager.isRTL ? ChevronLeft : ChevronRight;
  const corps = (
    <>
      {Icone ? <Icone size={taille} color={palette.texteAttenue} /> : null}
      <View style={styles.textes}>
        <Text style={textes.texte}>{libelle}</Text>
        {detail ? <Text style={textes.petit}>{detail}</Text> : null}
      </View>
      {fin ?? (onPress ? <Chevron size={taille} color={palette.texteAttenue} /> : null)}
    </>
  );
  const style = [styles.ligne, { backgroundColor: palette.surface, boxShadow: palette.ombre ?? undefined }];
  if (!onPress) return <View style={style}>{corps}</View>;
  return (
    <Appui onPress={onPress} style={style} accessibilityLabel={accessibilityLabel ?? [libelle, detail].filter(Boolean).join(', ')} accessibilityHint={accessibilityHint}>
      {corps}
    </Appui>
  );
}

export function Groupe({ titre, children }) {
  const { textes } = useStyleA();
  return (
    <View style={styles.groupe}>
      {titre ? (
        <Text style={[textes.petitFort, styles.titre]} accessibilityRole="header">
          {titre}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.m, paddingHorizontal: ESPACE.m, paddingVertical: ESPACE.s, borderRadius: RAYON.carte, minHeight: 56 },
  textes: { flex: 1, gap: ESPACE.xs / 2 },
  groupe: { gap: ESPACE.xs },
  titre: { paddingHorizontal: ESPACE.xs, paddingBottom: ESPACE.xs },
});
