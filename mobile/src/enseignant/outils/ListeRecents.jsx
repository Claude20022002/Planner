// Rôle : les durées récentes du minuteur (MOB-30, avenant 2) : un appui relance la durée et son nom.
import { Text, View } from 'react-native';
import Play from 'lucide-react-native/icons/play';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import BoutonRond from './BoutonRond';
import { ecrireReste } from './minuteur';
import { direDuree } from './textesMinuteur';

export default function ListeRecents({ recents, tx, onLancer, onEffacer }) {
  if (!recents?.length) return null;
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between px-4">
        <Text className="shrink font-demi text-lg text-lettre" accessibilityRole="header">{tx.recents}</Text>
        <Appui onPress={onEffacer} accessibilityRole="button" accessibilityLabel={tx.effacerRecents} className="min-h-12 justify-center px-2">
          <Text className="font-demi text-base text-accent">{tx.effacer}</Text>
        </Appui>
      </View>
      <Groupe>
        {recents.map((recent) => {
          const duree = direDuree(recent.s);
          return (
            <View key={`${recent.s}-${recent.nom}`} className="flex-row items-center gap-3 px-4 py-3">
              <View className="flex-1">
                <Text className="font-texte text-3xl text-lettre" style={{ fontVariant: ['tabular-nums'] }}>{ecrireReste(recent.s * 1000)}</Text>
                <Text className="font-texte text-sm text-lettre-attenuee">{recent.nom || duree}</Text>
              </View>
              <BoutonRond icone={Play} plein cote={48} libelle={tx.lancerRecent(recent.nom ? `${recent.nom}, ${duree}` : duree)} onPress={() => onLancer(recent)} />
            </View>
          );
        })}
      </Groupe>
    </View>
  );
}
