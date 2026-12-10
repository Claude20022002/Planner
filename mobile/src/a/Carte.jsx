import { StyleSheet, View } from 'react-native';
import Appui from './Appui';
import { ESPACE, RAYON, useStyleA } from './style';

/**
 * Carte de la version A (plan, § 4.3) : sans bordure ni ombre, détachée du fond par la surface du
 * thème et par l'espace autour ; en clair, l'ombre de la charte (A18). Touchable si elle reçoit `onPress` (appui de Appui.jsx) ;
 * `teintee` lui donne le fond de la carte du moment (accent atténué).
 */
export default function Carte({ children, onPress, teintee = false, style, accessibilityLabel, accessibilityHint }) {
  const { palette } = useStyleA();
  const fond = { backgroundColor: teintee ? palette.fondMoment : palette.surface, boxShadow: palette.ombre ?? undefined };
  if (!onPress) return <View style={[styles.carte, fond, style]}>{children}</View>;
  return (
    <Appui onPress={onPress} style={[styles.carte, fond, style]} accessibilityLabel={accessibilityLabel} accessibilityHint={accessibilityHint}>
      {children}
    </Appui>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: RAYON.carte, padding: ESPACE.m, gap: ESPACE.s },
});
