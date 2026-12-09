// Rôle : squelette du renouveau : la forme de la liste finale, en blocs de hauteurs fixes, sans animation.
// Il n'apparaît qu'après une seconde d'attente (attente.js) et n'est jamais laissé seul plus de dix secondes.
import { View } from 'react-native';
import { ESPACES, HAUTEURS, RAYONS, TRAITS } from './jetons';
import { useTheme } from './Theme';

/** `lignes` : le nombre de lignes de la liste finale ; `hauteur` : la hauteur d'une ligne ; `etiquette` : nom accessible */
export default function Squelette({ lignes = 3, hauteur = HAUTEURS.ligneSeance, etiquette, style }) {
  const theme = useTheme();
  return (
    <View accessible accessibilityLabel={etiquette} style={[{ gap: ESPACES[2] }, style]}>
      {Array.from({ length: lignes }, (_, rang) => (
        <View
          key={rang}
          style={{
            height: hauteur,
            justifyContent: 'center',
            gap: ESPACES[2],
            padding: ESPACES[4],
            borderRadius: RAYONS.fiche,
            borderWidth: TRAITS.filet,
            borderColor: theme.filet,
            backgroundColor: theme.fiche,
          }}
        >
          <View style={{ height: 12, width: '40%', borderRadius: RAYONS.etiquette, backgroundColor: theme.filet }} />
          <View style={{ height: 12, width: '70%', borderRadius: RAYONS.etiquette, backgroundColor: theme.filet }} />
        </View>
      ))}
    </View>
  );
}
