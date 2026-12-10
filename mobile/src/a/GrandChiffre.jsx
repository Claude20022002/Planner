import { StyleSheet, Text, View } from 'react-native';
import { ESPACE, useStyleA } from './style';

/**
 * Grand chiffre de la version A (plan, § 4.3) : le nombre en Inter gras, en couleur d'accent, son
 * unité en petit à côté (« 12 » « min »). Les deux passent à la ligne si le texte agrandi ne tient
 * plus, sans être coupés. Le lecteur d'écran lit la phrase entière (`lecture`), pas « 12 min ».
 */
export default function GrandChiffre({ valeur, unite, lecture, avant }) {
  const { textes } = useStyleA();
  return (
    <View style={styles.ligne} accessible accessibilityLabel={lecture ?? [avant, valeur, unite].filter(Boolean).join(' ')}>
      {avant ? <Text style={textes.unite}>{avant}</Text> : null}
      <Text style={textes.grandChiffre}>{valeur}</Text>
      {unite ? <Text style={textes.unite}>{unite}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: ESPACE.s },
});
