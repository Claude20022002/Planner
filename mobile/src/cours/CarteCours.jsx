// Rôle : carte d'un cours dans « Mes cours » : son nom, la couleur de sa ligne, la pastille « Nouveau » ; sans code ni groupe (Q10).
import { Text, View } from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** `nouveau` : quelque chose est arrivé depuis ma dernière visite ; dit en texte, pas seulement en couleur (RI-20) */
export default function CarteCours({ cours, nouveau, tx, onPress }) {
  const { couleurs } = useTheme();
  const libelle = nouveau ? tx.carte.replace('{{nom}}', cours.nom_cours) : cours.nom_cours;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-16 flex-row items-center gap-3 rounded-carte bg-cellule px-4 py-3">
      <View className="h-10 w-2 rounded-pilule" style={{ backgroundColor: lineColor(cours.code_cours) }} />
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre" numberOfLines={3}>{cours.nom_cours}</Text>
        {nouveau ? (
          <View className="flex-row">
            <View className="rounded-pilule bg-fond px-2.5 py-0.5">
              <Text className="font-gras text-xs text-accent">{tx.nouveau}</Text>
            </View>
          </View>
        ) : null}
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}
