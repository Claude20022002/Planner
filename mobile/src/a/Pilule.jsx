import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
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
 * `petite` : libellé en petit texte, pour une commande secondaire qui doit tenir à côté d'une autre
 * (« Semaine précédente », « Semaine suivante » : choix de Whissy du 10 déc.) ; la zone tactile ne change pas.
 * En attente, l'indicateur prend la place du libellé dans le bouton, qui garde sa largeur (RI-35).
 * `pastille` : un nombre dans une pastille d'accent après le libellé (« Nouveautés (3) », A16) ; le
 * lecteur d'écran ne la lit pas seule : `accessibilityLabel` dit la phrase entière.
 * Le libellé passe à la ligne plutôt que d'être coupé, à 200 % comme à 100 %.
 */
export default function Pilule({ libelle, onPress, variante = 'principale', attente = false, desactive = false, icone: Icone, iconeApres = false, petite = false, pastille = null, accessibilityLabel, accessibilityHint, style }) {
  const { palette } = useStyleA();
  const { polices } = useTheme();
  const fond = { principale: palette.accent, secondaire: palette.surface, texte: 'transparent' }[variante];
  const couleur = variante === 'principale' ? palette.surAccent : palette.accent;
  const tailleTexte = petite ? TAILLES.petit : TAILLES.texte;
  const taille = useTailleIcone(tailleTexte);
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
      <Text style={[styles.libelle, { color: couleur, fontFamily: polices.texteGras, fontSize: tailleTexte }, attente && styles.cache]}>{libelle}</Text>
      {pastille ? (
        <View style={[styles.pastille, { backgroundColor: palette.accent }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Text style={{ color: palette.surAccent, fontFamily: polices.texteGras, fontSize: TAILLES.petit, fontVariant: ['tabular-nums'] }}>{pastille}</Text>
        </View>
      ) : null}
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
  // Sans fond, le bouton texte n'a pas besoin de marge pour se lire : deux tiennent côte à côte
  // à 411 dp (rendu du 10 déc.) ; la zone tactile garde ses 48 × 48 (Appui)
  texte: { paddingHorizontal: ESPACE.xs, gap: ESPACE.xs },
  // Aligné au début (et donc à droite en arabe) : passé à la ligne, le libellé reste contre son icône
  libelle: { flexShrink: 1 },
  // Le libellé garde sa place sous l'indicateur : le bouton ne change pas de taille
  cache: { opacity: 0 },
  desactive: { opacity: 0.5 },
  pastille: { minWidth: 22, paddingHorizontal: ESPACE.xs, borderRadius: RAYON.pilule, alignItems: 'center', justifyContent: 'center' },
});
