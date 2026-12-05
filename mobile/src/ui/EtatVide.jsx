import { Text, View } from 'react-native';
import { creerStyles, useTheme } from '../theme';
import Bouton from './Bouton';
import IconeVivante from './IconeVivante';

/**
 * État vide (étude du style, § 5.3) : une icône qui apparaît, une phrase, une explication et, au
 * besoin, une action (« Voir la semaine »). Remplace le texte seul des écrans sans séance.
 */
export default function EtatVide({ icone = 'agendaVide', titre, texte, action }) {
  const { couleurs } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.etat}>
      <View style={styles.rond}>
        <IconeVivante nom={icone} animation="apparition" taille={32} couleur={couleurs.accent} />
      </View>
      {titre ? <Text style={styles.titre} accessibilityRole="header">{titre}</Text> : null}
      {texte ? <Text style={styles.texte}>{texte}</Text> : null}
      {action ? <Bouton titre={action.titre} icone={action.icone} onPress={action.onPress} variante="secondaire" style={styles.action} /> : null}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  etat: { alignItems: 'center', paddingHorizontal: t.espaces.large, paddingVertical: t.espaces.ample, gap: t.espaces.petit },
  rond: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: t.couleurs.cellule, marginBottom: t.espaces.petit, ...t.ombre },
  titre: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.titre, textAlign: 'center' },
  texte: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.texte, lineHeight: 24, textAlign: 'center' },
  action: { marginTop: t.espaces.moyen },
}));
