// Rôle : une ligne à cocher (plusieurs) ou à choisir (une seule), sur toute sa largeur (MOB-25, lot A) ; se pose dans un Groupe.
import { Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';

/** `plusieurs` : case carrée ; sinon rond. L'état se lit à la forme et à la coche, pas à la couleur seule. */
export default function LigneChoix({ titre, detail, actif, plusieurs = false, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui
      onPress={onPress}
      accessibilityRole={plusieurs ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: actif }}
      accessibilityLabel={[titre, detail].filter(Boolean).join(', ')}
      className="min-h-[64px] flex-row items-center gap-3 px-4 py-3"
    >
      <View className={`h-6 w-6 items-center justify-center border-2 ${plusieurs ? 'rounded-commande' : 'rounded-pilule'} ${actif ? 'border-accent bg-accent' : 'border-lettre-attenuee'}`}>
        {actif ? <Icone de={Check} taille={16} epaisseur={3} couleur={couleurs.surAccent} /> : null}
      </View>
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre">{titre}</Text>
        {detail ? <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
      </View>
    </Appui>
  );
}
