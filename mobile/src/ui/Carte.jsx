import { View } from 'react-native';
import { creerStyles } from '../theme';

/**
 * Carte de l'étude du style (§ 5.2) : rayon de 20 px et ombre de la charte (ombre-carte) en clair ;
 * en sombre, la surface et un filet. `serree` retire la marge intérieure (liste de lignes).
 */
export default function Carte({ serree = false, style, children, ...vue }) {
  const styles = useStyles();
  return (
    <View style={[styles.carte, serree && styles.serree, style]} {...vue}>
      {children}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  carte: { marginHorizontal: t.espaces.base, padding: t.espaces.base, gap: t.espaces.petit, backgroundColor: t.couleurs.cellule, borderRadius: t.rayons.lg, ...t.ombre },
  serree: { padding: 0, gap: 0, overflow: 'hidden' },
}));
