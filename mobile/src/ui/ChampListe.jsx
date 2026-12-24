// Rôle : champ qui ouvre une liste de choix. Le lecteur d'écran l'annonce comme une liste, avec la valeur choisie.
import { Text, View } from 'react-native';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { Libelle } from '../formulaire/ChampTexte';
import { useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';

export default function ChampListe({ libelle, valeur, placeholder, listeLibelle, onPress }) {
  const { couleurs } = useTheme();
  const affiche = valeur || placeholder;
  const nom = [libelle, listeLibelle, valeur || placeholder].filter(Boolean).join(', ');
  return (
    <View className="gap-1">
      <Libelle>{libelle}</Libelle>
      <Appui
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={nom}
        className="min-h-12 flex-row items-center gap-2 rounded-commande border border-filet bg-cellule px-3"
      >
        <Text className={`flex-1 font-texte text-base ${valeur ? 'text-lettre' : 'text-lettre-attenuee'}`}>{affiche}</Text>
        <Icone de={ChevronDown} taille={20} couleur={couleurs.lettreAttenuee} />
      </Appui>
    </View>
  );
}
