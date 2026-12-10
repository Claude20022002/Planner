import { StyleSheet, Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import { useTheme } from '../theme';
import Appui from './Appui';
import { ESPACE, RAYON, TAILLES, useStyleA, useTailleIcone } from './style';

/**
 * Choix en pilules de la version A (UIX-10h) : une option parmi quelques-unes (thème, langue).
 * L'option choisie est sur l'accent, avec une coche : la forme le dit autant que la couleur
 * (RI-20) ; le lecteur d'écran lit un groupe de boutons radio. Les pilules passent à la ligne
 * quand elles ne tiennent plus (320 dp, 200 %).
 */
export default function Choix({ options, valeur, onChoisir, libelle }) {
  const { palette } = useStyleA();
  const { polices } = useTheme();
  const taille = useTailleIcone();
  return (
    <View style={styles.groupe} accessibilityRole="radiogroup" accessibilityLabel={libelle}>
      {options.map((o) => {
        const actif = o.valeur === valeur;
        const couleur = actif ? palette.surAccent : palette.texte;
        return (
          <Appui
            key={o.valeur}
            onPress={() => onChoisir(o.valeur)}
            accessibilityRole="radio"
            accessibilityState={{ checked: actif }}
            accessibilityLabel={o.libelle}
            style={[styles.option, { backgroundColor: actif ? palette.accent : palette.surface }]}
          >
            {actif ? <Check size={taille} color={couleur} /> : null}
            <Text style={{ color: couleur, fontFamily: polices.texteGras, fontSize: TAILLES.texte }}>{o.libelle}</Text>
          </Appui>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  groupe: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACE.s },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: ESPACE.xs, borderRadius: RAYON.pilule, paddingHorizontal: ESPACE.l },
});
