// Rôle : un choix unique en pastilles, avec son libellé et son erreur : groupe de boutons radio pour le lecteur d'écran.
import { ScrollView, Text, View } from 'react-native';
import Appui from '../ui/Appui';
import { Libelle, SousChamp } from './ChampTexte';

/** `options` : [{ id, nom }] ; `defilant` : une seule rangée qui défile (longue liste de filières) */
export default function Choix({ libelle, options, valeur, onChoisir, erreur, surPlace, defilant = false }) {
  const pastilles = options.map(({ id, nom }) => {
    const actif = String(id ?? '') === String(valeur ?? '');
    return (
      <Appui
        key={String(id ?? 'aucun')}
        onPress={() => onChoisir(id)}
        accessibilityRole="radio"
        accessibilityState={{ checked: actif }}
        accessibilityLabel={nom}
        className={`min-h-12 justify-center rounded-pilule px-3.5 ${actif ? 'bg-accent' : 'border border-filet'}`}
      >
        <Text className={`font-demi text-sm ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{nom}</Text>
      </Appui>
    );
  });
  return (
    <View className="gap-1.5" onLayout={surPlace} accessibilityRole="radiogroup" accessibilityLabel={libelle}>
      <Libelle>{libelle}</Libelle>
      {defilant ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4" contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">{pastilles}</ScrollView>
      ) : <View className="flex-row flex-wrap gap-2">{pastilles}</View>}
      <SousChamp erreur={erreur} />
    </View>
  );
}
