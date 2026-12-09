// Rôle : état vide du renouveau : une icône, un titre, une phrase et une action facultative. Jamais un écran
// blanc : un écran vide dit ce qu'il attend et ce qu'on peut faire.
import { View } from 'react-native';
import Bouton from './Bouton';
import Texte from './Texte';
import { ESPACES } from './jetons';
import { useTheme } from './Theme';

export default function EtatVide({ icone: Icone, titre, texte, action, onAction, style }) {
  const theme = useTheme();
  return (
    <View style={[{ alignItems: 'center', gap: ESPACES[3], paddingHorizontal: ESPACES[4], paddingVertical: ESPACES[6] }, style]}>
      {Icone ? <Icone size={32} color={theme.lettreDouce} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      <Texte variante="intertitre" style={{ textAlign: 'center' }}>
        {titre}
      </Texte>
      {texte ? (
        <Texte variante="secondaire" role="lettreDouce" style={{ textAlign: 'center' }}>
          {texte}
        </Texte>
      ) : null}
      {action ? <Bouton variante="secondaire" titre={action} onPress={onAction} /> : null}
    </View>
  );
}
