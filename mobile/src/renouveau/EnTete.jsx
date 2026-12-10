// Rôle : en-tête d'écran du renouveau : le bouton de retour, le titre de l'écran, un sous-titre facultatif
// et une seule action à droite (la cloche des alertes). Hauteur minimale fixe : rien ne bouge quand le
// contenu arrive. La marge latérale est celle de l'écran (Ecran), pas la sienne.
import { View } from 'react-native';
import Appui from './Appui';
import Texte from './Texte';
import { ChevronArriere } from './icones';
import { ESPACES, HAUTEURS } from './jetons';
import { useTheme } from './Theme';

/**
 * `retour` : { surPress, nom } — le nom accessible du bouton de retour ; `action` : un seul élément à droite.
 */
export default function EnTete({ titre, sousTitre, retour, action }) {
  const theme = useTheme();
  return (
    <View
      style={{
        minHeight: HAUTEURS.entete,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: ESPACES[3],
        paddingTop: ESPACES[3],
        paddingBottom: ESPACES[2],
      }}
    >
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: ESPACES[2] }}>
        {retour ? (
          <Appui
            onPress={retour.surPress}
            accessibilityRole="button"
            accessibilityLabel={retour.nom}
            styleZone={{ minWidth: HAUTEURS.cible, minHeight: HAUTEURS.cible, justifyContent: 'center' }}
            style={{ alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronArriere size={24} color={theme.lettre} accessibilityElementsHidden importantForAccessibility="no" />
          </Appui>
        ) : null}
        <View style={{ flex: 1, gap: ESPACES[1] }}>
          <Texte variante="titreEcran" accessibilityRole="header">
            {titre}
          </Texte>
          {sousTitre ? (
            <Texte variante="secondaire" role="lettreDouce">
              {sousTitre}
            </Texte>
          ) : null}
        </View>
      </View>
      {action ?? null}
    </View>
  );
}
