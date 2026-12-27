// Rôle : pastille d'un cours (COU-16) : son initiale sur sa couleur, la même que dans l'emploi du temps ; décorative, le nom est toujours écrit à côté.
import { Text, View } from 'react-native';
import { couleurCours, initialeCours } from '../../../shared/cours/flux.js';

/** `cours` : { code_cours, id_cours, nom_cours }. Le texte ne suit pas la taille du texte : le rond ne se déforme pas. */
export default function Pastille({ cours }) {
  return (
    <View className="h-11 w-11 items-center justify-center rounded-pilule" style={{ backgroundColor: couleurCours(cours) }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text allowFontScaling={false} className="font-gras text-2xl text-charte-blanc">{initialeCours(cours.nom_cours)}</Text>
    </View>
  );
}
