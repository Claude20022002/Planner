// Rôle : champ qui ouvre une liste de choix. Le lecteur d'écran l'annonce comme une liste, avec la valeur choisie.
import { Text, View } from 'react-native';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { Libelle, SousChamp } from '../formulaire/ChampTexte';
import { useTheme } from '../theme';
import Appui from './Appui';
import Icone from './Icone';

/** `aide` : la règle écrite dessous ; `erreur` prend sa place ; `desactive` : le champ attend un autre choix ; `surPlace` : reçoit la position du champ, pour y revenir s'il est en erreur. */
export default function ChampListe({ libelle, valeur, placeholder, listeLibelle, onPress, aide, erreur, surPlace, desactive = false }) {
  const { couleurs } = useTheme();
  const affiche = valeur || placeholder;
  const nom = [libelle, listeLibelle, valeur || placeholder].filter(Boolean).join(', ');
  return (
    <View className="gap-1" onLayout={surPlace}>
      <Libelle>{libelle}</Libelle>
      <Appui
        onPress={onPress}
        accessibilityRole="button"
        disabled={desactive}
        accessibilityLabel={nom}
        accessibilityHint={erreur || aide}
        accessibilityState={{ disabled: desactive }}
        className={`min-h-12 flex-row items-center gap-2 rounded-commande border px-3 ${erreur ? 'border-annule' : 'border-filet'} ${desactive ? '' : 'bg-cellule'}`}
      >
        <Text className={`flex-1 font-texte text-base ${valeur ? 'text-lettre' : 'text-lettre-attenuee'}`}>{affiche}</Text>
        <Icone de={ChevronDown} taille={20} couleur={couleurs.lettreAttenuee} />
      </Appui>
      <SousChamp aide={aide} erreur={erreur} />
    </View>
  );
}
