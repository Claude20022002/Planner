import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import Carte from './Carte';
import GrandChiffre from './GrandChiffre';
import { useStyleA } from './style';

/**
 * Carte à grand chiffre de Moi (plan, § 4.2) : le nombre en grand, son nom dessous, une précision
 * en petit. Touchable : elle ouvre la page de ce qu'elle compte. Sans nombre connu (pas encore lu,
 * ou illisible), un tiret, jamais un zéro trompeur (RI-27). Le lecteur d'écran lit la phrase
 * entière (`lecture`). Deux cartes par ligne quand elles tiennent, une seule sinon : la largeur
 * minimale grandit avec le texte du téléphone (à 200 %, « Nouveauté » se coupait au milieu du mot).
 */
export default function CarteChiffre({ valeur, libelle, detail, lecture, onPress }) {
  const { textes } = useStyleA();
  const connu = typeof valeur === 'number';
  const echelle = Math.min(Math.max(useWindowDimensions().fontScale, 1), 2);
  return (
    <Carte onPress={onPress} style={[styles.carte, { flexBasis: LARGEUR_MINIMALE * echelle }]} accessibilityLabel={[connu ? lecture : libelle, detail].filter(Boolean).join(', ')}>
      <GrandChiffre valeur={connu ? String(valeur) : '–'} />
      <Text style={textes.titreCarte}>{libelle}</Text>
      {detail ? <Text style={textes.petit}>{detail}</Text> : null}
    </Carte>
  );
}

// Deux par ligne à partir de 150 dp chacune (à 100 %) ; en dessous, la carte prend toute la ligne
const LARGEUR_MINIMALE = 150;

const styles = StyleSheet.create({
  carte: { flexGrow: 1, gap: 2 },
});
