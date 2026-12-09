// Rôle : en-tête d'écran du renouveau : le titre de l'écran, un sous-titre facultatif et une seule action
// à droite (la cloche des alertes). Hauteur minimale fixe : rien ne bouge quand le contenu arrive.
import { View } from 'react-native';
import Texte from './Texte';
import { ESPACES, HAUTEURS, MARGE } from './jetons';

export default function EnTete({ titre, sousTitre, action }) {
  return (
    <View
      style={{
        minHeight: HAUTEURS.entete,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: ESPACES[3],
        paddingHorizontal: MARGE,
        paddingTop: ESPACES[3],
        paddingBottom: ESPACES[2],
      }}
    >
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
      {action ?? null}
    </View>
  );
}
