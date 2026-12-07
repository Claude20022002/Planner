import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BoutonEspaces from '../espaces/BoutonEspaces';
import { creerStyles, espace } from '../theme';

/**
 * Écran : barre de titre sur la surface du thème (charte, UIX-10d), puis le
 * sol. Le bouton des espaces (Planner, Bibliothèque, Jeux, Quiz, sites web) ouvre tous les
 * espaces en deux gestes ; les écrans de détail le remplacent par leur bouton retour.
 * Étude du style (§ 5.3) : titre en grand et en gras, comme les titres du site.
 */
export default function Ecran({ titre, droite, espaces = true, children }) {
  const marges = useSafeAreaInsets();
  const styles = useStyles();
  return (
    <View style={styles.ecran}>
      <View style={[styles.barre, { paddingTop: marges.top + 10 }]}>
        <Text style={styles.titre} accessibilityRole="header" maxFontSizeMultiplier={1.4} numberOfLines={1}>
          {titre}
        </Text>
        {droite}
        {espaces ? <BoutonEspaces /> : null}
      </View>
      {children}
    </View>
  );
}

/** Message d'état (vide, erreur, hors ligne) */
export function Message({ children, discret = false }) {
  const styles = useStyles();
  return <Text style={[styles.message, discret && styles.discret]}>{children}</Text>;
}

const useStyles = creerStyles((t) => ({
  ecran: { flex: 1, backgroundColor: t.couleurs.fond },
  barre: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: t.couleurs.cadre,
    paddingLeft: t.espaces.base,
    paddingRight: t.espaces.mini,
    paddingBottom: t.espaces.petit,
    borderBottomWidth: 1,
    borderBottomColor: t.couleurs.bordCadre,
  },
  titre: { flex: 1, color: t.couleurs.surCadre, fontFamily: t.polices.panneauGras, fontSize: t.texte.titreEcran, textTransform: t.capitales, letterSpacing: espace(t, 1.2) },
  message: { color: t.couleurs.lettre, fontFamily: t.polices.texte, fontSize: t.texte.texte, padding: t.espaces.base, lineHeight: 24 },
  discret: { color: t.couleurs.lettreAttenuee, fontSize: t.texte.petit, paddingVertical: t.espaces.petit },
}));
