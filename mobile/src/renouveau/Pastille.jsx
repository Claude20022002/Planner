// Rôle : pastille du renouveau : un nombre déjà mis en forme (alertes non lues) sur la couleur d'action ;
// rien à zéro. Le texte vient de l'écran : « 3 », « 99+ ».
import { View } from 'react-native';
import Texte from './Texte';
import { ESPACES, RAYONS } from './jetons';
import { useTheme } from './Theme';

export default function Pastille({ texte, style }) {
  const theme = useTheme();
  if (!texte) return null;
  return (
    <View
      style={[
        {
          minWidth: 20,
          height: 20,
          paddingHorizontal: ESPACES[1],
          borderRadius: RAYONS.etiquette,
          backgroundColor: theme.action,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Texte variante="compte" role="surAction">
        {texte}
      </Texte>
    </View>
  );
}
