// Rôle : les deux onglets d'un cours (COU-16) : Flux, Travaux et devoirs. L'onglet choisi se lit à la graisse et au trait, jamais à la seule couleur (RI-20).
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';

/** `onglets` : [{ cle, libelle }] ; sans animation : changer d'onglet est un geste répété */
export default function OngletsCours({ onglets, actif, libelle, onChoisir }) {
  return (
    <View className="mx-4 mt-3 flex-row flex-wrap border-b border-filet" accessibilityRole="tablist" accessibilityLabel={libelle}>
      {onglets.map((o) => {
        const choisi = o.cle === actif;
        return (
          <Appui
            key={o.cle}
            onPress={() => onChoisir(o.cle)}
            accessibilityRole="tab"
            accessibilityState={{ selected: choisi }}
            accessibilityLabel={o.libelle}
            className={`min-h-12 justify-center border-b-2 px-4 ${choisi ? 'border-accent' : 'border-transparent'}`}
          >
            <Text className={choisi ? 'font-gras text-base text-accent' : 'font-demi text-base text-lettre-attenuee'}>{o.libelle}</Text>
          </Appui>
        );
      })}
    </View>
  );
}
