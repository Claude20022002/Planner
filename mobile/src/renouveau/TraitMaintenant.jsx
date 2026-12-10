// Rôle : trait de l'heure du renouveau : une ligne horizontale à la position de l'heure courante dans la
// journée, avec son heure. Il ne bouge que d'une minute en une minute ; décoratif, le texte voisin dit l'heure.
import { View } from 'react-native';
import Texte from './Texte';
import { ESPACES, TRAITS } from './jetons';
import { useTheme } from './Theme';

/**
 * `position` : fraction de la hauteur du jour (0 = première heure affichée, 1 = dernière) ; sans elle, le trait
 * est posé dans le flux, entre deux fiches ; `libelle` : « 10:24 »
 */
export default function TraitMaintenant({ position, libelle, style }) {
  const theme = useTheme();
  const pose = position === undefined || position === null;
  const haut = pose ? undefined : `${Math.round(Math.min(Math.max(position, 0), 1) * 1000) / 10}%`;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        {
          ...(pose ? {} : { position: 'absolute', start: 0, end: 0, top: haut }),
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
