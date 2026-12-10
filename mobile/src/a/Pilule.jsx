import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme';
import Appui from './Appui';
import { ESPACE, RAYON, TAILLES, useStyleA, useTailleIcone } from './style';

/**
 * Bouton en pilule de la version A (UIX-10h) :
 *  - « principale » : fond d'accent, la seule action principale d'un écran (RI-01) ;
 *  - « secondaire » : fond de surface, texte en accent ;
 *  - « texte » : sans fond, pour l'en-tête (« Scanner », « Nouveautés 3 ») : jamais une icône seule (RI-05).
 * `icone` : une icône Lucide (`lucide-react-native/icons/<nom>`) de la couleur du libellé, avant
 * lui, ou après avec `iconeApres` (« Semaine suivante › ») ; le lecteur d'écran lit le libellé seul.
 * En attente, l'indicateur prend la place du libellé dans le bouton, qui garde sa largeur (RI-35).
 * Le libellé passe à la ligne plutôt que d'être coupé, à 200 % comme à 100 %.
 */
export default function Pilule({ libelle, onPress, variante = 'principale', attente = false, desactive = false, icone: Icone, iconeApres = false, accessibilityLabel, accessibilityHint, style }) {
  const { palette } = useStyleA();
  const { polices } = useTheme();
  const fond = { principale: palette.accent, secondaire: palette.surface, texte: 'transparent' }[variante];
  const couleur = variante === 'principale' ? palette.surAccent : palette.accent;
  const taille = useTailleIcone();
  const icone = Icone ? <Icone size={taille} color={couleur} style={attente ? styles.cache : undefined} /> : null;

  return (
    <Appui
      onPress={onPress}
      desactive={desactive || attente}
      accessibilityLabel={accessibilityLabel ?? libelle}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ busy: attente }}
      style={[styles.pilule, variante === 'texte' && styles.texte, { backgroundColor: fond }, desactive && styles.desactive, style]}
    >
      {iconeApres ? null : icone}
      <Text style={[styles.libelle, { color: couleur, fontFamily: polices.texteGras }, attente && styles.cache]}>{libelle}</Text>
      {iconeApres ? icone : null}
      {attente ? <ActivityIndicator color={couleur} style={StyleSheet.absoluteFill} /> : null}
    </Appui>
  );
}

const styles = StyleSheet.create({
  pilule: {
    borderRadius: RAYON.pilule,
    paddingHorizontal: ESPACE.l,
    paddingVertical: ESPACE.s,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ESPACE.s,
    alignSelf: 'flex-start',
  },
  texte: { paddingHorizontal: ESPACE.s },
  libelle: { fontSize: TAILLES.texte, textAlign: 'center', flexShrink: 1 },
  // Le libellé garde sa place sous l'indicateur : le bouton ne change pas de taille
  cache: { opacity: 0 },
  desactive: { opacity: 0.5 },
});
