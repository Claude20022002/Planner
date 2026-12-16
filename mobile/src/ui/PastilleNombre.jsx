// Rôle : pastille du nombre de non lues, au coin de fin du logo, cachée au lecteur d'écran (le bouton dit le nombre entier).
import { Text, View } from 'react-native';
import { textePastille } from '../alertes/pastilles';

/** Visible dès 1. Le chiffre ne suit pas le texte au-delà de 1,2 fois, pour rester sur le logo à 200 %. */
export default function PastilleNombre({ nombre }) {
  const texte = textePastille(nombre);
  if (!texte) return null;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="items-center justify-center rounded-pilule border-2 border-fond bg-accent px-1"
      style={{ position: 'absolute', top: 0, end: 0, height: 20, minWidth: 20 }}
    >
      <Text className="font-demi text-xs text-sur-accent" maxFontSizeMultiplier={1.2}>{texte}</Text>
    </View>
  );
}
