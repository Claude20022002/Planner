// Rôle : feuille du bas d'un filtre. La liste des choix, une coche sur le choix courant.
import { Text, View } from 'react-native';
import Check from 'lucide-react-native/icons/check';
import Defilement from '../verre/Defilement';
import Feuille from '../verre/Feuille';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/**
 * `options` : { cle, libelle, choisi, onPress }.
 * Le groupe radio est dans la feuille, pas sur la rangée de puces. Une longue liste défile sans couvrir tout l'écran.
 */
export default function FeuilleChoix({ visible, titre, fermer, options }) {
  const { couleurs } = useTheme();
  if (!visible) return null;
  return (
    <Feuille visible titre={titre} fermer={fermer} style={{ maxHeight: '88%' }}>
      <Defilement>
        <View accessibilityRole="radiogroup" accessibilityLabel={titre} className="px-4">
          {options.map((option) => (
            <Appui
              key={option.cle}
              onPress={() => {
                option.onPress();
                fermer();
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: option.choisi }}
              accessibilityLabel={option.libelle}
              className="min-h-12 flex-row items-center gap-3"
            >
              <Text className={option.choisi ? 'flex-1 font-demi text-base text-lettre' : 'flex-1 font-texte text-base text-lettre'}>
                {option.libelle}
              </Text>
              {option.choisi ? <Icone de={Check} taille={20} couleur={couleurs.accent} /> : <View className="h-5 w-5" />}
            </Appui>
          ))}
        </View>
      </Defilement>
    </Feuille>
  );
}
