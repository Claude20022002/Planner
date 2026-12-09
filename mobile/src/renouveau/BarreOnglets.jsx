// Rôle : barre d'onglets du renouveau : quatre onglets, chacun avec son icône et son nom. L'onglet actif
// est marqué par la couleur d'action et par un trait au-dessus, jamais par la couleur seule.
import { View } from 'react-native';
import Appui from './Appui';
import Texte from './Texte';
import { ESPACES, HAUTEURS, TRAITS } from './jetons';
import { useTheme } from './Theme';

/**
 * `onglets` : [{ cle, nom, icone }] ; `actif` : la clé de l'onglet ouvert ; `onChoisir(cle)`.
 * Le nom de chaque onglet est aussi son nom accessible : l'icône seule ne dit rien.
 */
export default function BarreOnglets({ onglets, actif, onChoisir, style }) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        {
          flexDirection: 'row',
          minHeight: HAUTEURS.onglets,
          paddingHorizontal: ESPACES[2],
          backgroundColor: theme.fiche,
          borderTopWidth: TRAITS.filet,
          borderTopColor: theme.filet,
        },
        style,
      ]}
    >
      {onglets.map((onglet) => {
        const selectionne = onglet.cle === actif;
        const Icone = onglet.icone;
        return (
          <Appui
            key={onglet.cle}
            onPress={() => onChoisir(onglet.cle)}
            accessibilityRole="tab"
            accessibilityState={{ selected: selectionne }}
            accessibilityLabel={onglet.nom}
            styleZone={{ flex: 1 }}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: ESPACES[1],
              paddingVertical: ESPACES[2],
              borderTopWidth: TRAITS.accent,
              borderTopColor: selectionne ? theme.action : 'transparent',
            }}
          >
            <Icone size={22} color={selectionne ? theme.action : theme.lettreDouce} accessibilityElementsHidden importantForAccessibility="no" />
            <Texte variante="legende" role={selectionne ? 'action' : 'lettreDouce'}>
              {onglet.nom}
            </Texte>
          </Appui>
        );
      })}
    </View>
  );
}
