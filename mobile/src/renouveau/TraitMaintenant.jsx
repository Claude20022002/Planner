// Rôle : trait de l'heure du renouveau : une ligne horizontale à la position de l'heure courante dans la
// journée, avec son heure. Il ne bouge que d'une minute en une minute ; décoratif, le texte voisin dit l'heure.
import { View } from 'react-native';
import Texte from './Texte';
import { ESPACES, TRAITS } from './jetons';
import { useTheme } from './Theme';

/** `libelle` : « 10:24 », l'heure de l'école ; le trait est posé dans le flux, entre deux fiches */
export default function TraitMaintenant({ libelle, style }) {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: ESPACES[2],
        },
        style,
      ]}
    >
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.action }} />
      <View style={{ flex: 1, height: TRAITS.accent, backgroundColor: theme.action }} />
      <Texte variante="legende" role="action">
        {libelle}
      </Texte>
    </View>
  );
}
