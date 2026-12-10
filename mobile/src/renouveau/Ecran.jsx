// Rôle : coque d'écran du renouveau : la surface (fond du thème), les zones sûres du téléphone, la marge
// latérale et le défilement quand le contenu dépasse la hauteur. Aucun en-tête natif : chaque écran a le sien.
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ESPACES, MARGE } from './jetons';
import { useTheme } from './Theme';

/**
 * `defiler` : le contenu défile (formulaires, listes) ; `contenu` : le style du contenu (écarts) ;
 * `style` : le style de la surface.
 */
export default function Ecran({ children, defiler = false, contenu, style }) {
  const theme = useTheme();
  const base = { paddingHorizontal: MARGE };
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[{ flex: 1, backgroundColor: theme.fond }, style]}>
      {defiler ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[{ gap: ESPACES[4], paddingBottom: ESPACES[6] }, base, contenu]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, gap: ESPACES[4] }, base, contenu]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
