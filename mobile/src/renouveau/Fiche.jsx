// Rôle : fiche du renouveau : la surface de contenu (fond de fiche, rayon 16, filet d'un pixel, aucune ombre,
// aucun flou). `appuyer` en fait une zone touchable.
import { View } from 'react-native';
import Appui from './Appui';
import { ESPACES, RAYONS, TRAITS } from './jetons';
import { useTheme } from './Theme';

export default function Fiche({ children, style, styleZone, appuyer, ...props }) {
  const theme = useTheme();
  const base = {
    backgroundColor: theme.fiche,
    borderRadius: RAYONS.fiche,
    borderWidth: TRAITS.filet,
    borderColor: theme.filet,
    padding: ESPACES[4],
  };
  if (appuyer) {
    return (
      <Appui style={[base, style]} styleZone={styleZone} onPress={appuyer} {...props}>
        {children}
      </Appui>
    );
  }
  return (
    <View style={[base, style]} {...props}>
      {children}
    </View>
  );
}
