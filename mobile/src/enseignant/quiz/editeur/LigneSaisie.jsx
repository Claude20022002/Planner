// Rôle : une ligne à écrire dans une question (MOB-25, lot B), comme dans Google Forms : un texte souligné, sa marque à gauche, et la croix qui la retire.
import { TextInput, View } from 'react-native';
import X from 'lucide-react-native/icons/x';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';
import { SAISIE } from '../../../ui/saisie';

/** `libelle` : lu par le lecteur d'écran et montré tant que la ligne est vide ; `retirer` : `{ libelle, onPress }`, absent quand la ligne doit rester */
export function ChampLigne({ libelle, gras = false, multiline = false, ...props }) {
  const { couleurs } = useTheme();
  return (
    <TextInput
      placeholder={libelle}
      placeholderTextColor={couleurs.lettreAttenuee}
      accessibilityLabel={libelle}
      maxLength={300}
      multiline={multiline}
      className={`min-h-12 flex-1 border-b border-filet px-1 text-lettre ${gras ? 'font-demi' : 'font-texte'} ${multiline ? 'py-3 text-base' : ''}`}
      style={multiline ? undefined : SAISIE}
      {...props}
    />
  );
}

export default function LigneSaisie({ marque, retirer, children, ...champ }) {
  const { couleurs } = useTheme();
  return (
    <View className="flex-row items-center gap-1">
      {marque}
      {children ?? <ChampLigne {...champ} />}
      {retirer ? (
        <Appui onPress={retirer.onPress} accessibilityRole="button" accessibilityLabel={retirer.libelle} className="h-12 w-12 items-center justify-center">
          <Icone de={X} taille={20} couleur={couleurs.lettreAttenuee} />
        </Appui>
      ) : null}
    </View>
  );
}
