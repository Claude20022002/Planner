// Rôle : donne le thème courant à React Native Paper et à NativeWind (variables de couleurs), sous le ThemeProvider de l'application.
import { useMemo } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { cssInterop, vars } from 'nativewind';
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { themePaper, variablesTailwind } from './jetonsUi';

// className sur les vues animées de Reanimated (retour d'appui, squelettes)
cssInterop(Animated.View, { className: 'style' });

// Paper dessine ses rares icônes internes (cases, menus) avec la police déjà installée ; nos icônes sont Lucide (Icone.jsx)
const REGLAGES = { icon: (props) => <MaterialCommunityIcons {...props} /> };

export default function FournisseurUi({ children }) {
  const theme = useTheme();
  const paper = useMemo(() => themePaper(theme, theme.sombre ? MD3DarkTheme : MD3LightTheme), [theme]);
  const couleurs = useMemo(() => vars(variablesTailwind(theme.couleurs)), [theme.couleurs]);
  return (
    <PaperProvider theme={paper} settings={REGLAGES}>
      <View style={[{ flex: 1 }, couleurs]}>{children}</View>
    </PaperProvider>
  );
}
