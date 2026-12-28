// Rôle : une ligne de la page d'une classe (MOB-25, lot A) : icône, nom de la partie, ce qui attend l'enseignant, nombre, chevron ; se pose dans un Groupe.
import { Text, View } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** `attend` : la phrase demande une action de l'enseignant (couleur d'accent) ; `nombre` : absent tant qu'il n'est pas connu. */
export default function LignePartie({ icone, titre, phrase, attend = false, nombre, onPress }) {
  const { couleurs } = useTheme();
  const connu = nombre !== undefined && nombre !== null;
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[titre, connu ? nombre : null, phrase].filter((x) => x || x === 0).join(', ')}
      className="min-h-[64px] flex-row items-center gap-3 px-4 py-3"
    >
      <Icone de={icone} couleur={couleurs.accent} />
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre">{titre}</Text>
        {phrase ? <Text className={attend ? 'font-demi text-sm text-accent' : 'font-texte text-sm text-lettre-attenuee'}>{phrase}</Text> : null}
      </View>
      {connu ? <Text className="font-texte text-base text-lettre-attenuee" style={{ fontVariant: ['tabular-nums'] }}>{nombre}</Text> : null}
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}
