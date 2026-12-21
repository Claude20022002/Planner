// Rôle : les deux présentations de Mes notes, Par semestre et Par date. Aucune lecture.
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';

const VUES = [
  ['semestre', 'parSemestre'],
  ['date', 'parDate'],
];

/** Deux onglets. Le choix actif se dit aussi en texte, pas seulement par la couleur. */
export default function VuesNotes({ vue, tx, onChoisir }) {
  return (
    <View className="flex-row gap-1 rounded-petit bg-cellule p-1" accessibilityRole="tablist" accessibilityLabel={tx.vuesNotes}>
      {VUES.map(([cle, phrase]) => {
        const actif = vue === cle;
        const libelle = tx[phrase];
        return (
          <Appui
            key={cle}
            exterieur="flex-1"
            onPress={() => onChoisir(cle)}
            accessibilityRole="tab"
            accessibilityLabel={libelle}
            accessibilityState={{ selected: actif }}
            className={actif ? 'min-h-12 items-center justify-center rounded-petit bg-accent px-2' : 'min-h-12 items-center justify-center rounded-petit px-2'}
          >
            <Text className={actif ? 'font-demi text-sm text-sur-accent' : 'font-moyen text-sm text-lettre'} numberOfLines={2}>{libelle}</Text>
          </Appui>
        );
      })}
    </View>
  );
}
