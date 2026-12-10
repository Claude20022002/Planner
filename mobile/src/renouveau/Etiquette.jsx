// Rôle : étiquette du renouveau : un état de séance dit par un mot et une couleur, jamais par la couleur
// seule. Le mot vient de l'écran (texte traduit), la couleur du thème.
import { View } from 'react-native';
import Texte from './Texte';
import { ESPACES, RAYONS, couleursStatut } from './jetons';
import { useTheme } from './Theme';

/** `statut` : planifie, confirme, reporte, a_reprogrammer, annule, realise ; `texte` : le mot affiché ; sans statut, l'étiquette est neutre (salle, type de cours) */
export default function Etiquette({ statut, texte, style }) {
  const theme = useTheme();
  // Neutre : le fond de l'écran et la lettre douce, un couple vérifié à 4,5:1 dans les deux thèmes
  const couleurs = statut ? couleursStatut(theme, statut) : { fond: theme.fond, texte: theme.lettreDouce };
  return (
    <View
      style={[
        {
          alignSelf: 'flex-start',
          backgroundColor: couleurs.fond,
          borderRadius: RAYONS.etiquette,
          paddingHorizontal: ESPACES[2],
          paddingVertical: ESPACES[1],
        },
        style,
      ]}
    >
      <Texte variante="legende" teinte={couleurs.texte}>
        {texte}
      </Texte>
    </View>
  );
}
