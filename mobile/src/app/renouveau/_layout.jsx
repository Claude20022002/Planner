// Rôle : disposition des routes du renouveau : le thème de la proposition, une pile sans en-tête natif et
// la barre d'état qui suit le thème. Ces routes sont hors du groupe des onglets : elles s'ouvrent sans
// session, ce qui est nécessaire à la galerie. Aucune route existante n'est touchée.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeRenouveau, useTheme } from '../../renouveau/Theme';
// Enregistre l'espace de noms « renouveau » dans i18next, sans modifier src/i18n.js
import '../../renouveau/textes';

function Pile() {
  const theme = useTheme();
  return (
    <>
      <StatusBar style={theme.sombre ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.fond } }} />
    </>
  );
}

export default function Disposition() {
  return (
    <ThemeRenouveau>
      <Pile />
    </ThemeRenouveau>
  );
}
