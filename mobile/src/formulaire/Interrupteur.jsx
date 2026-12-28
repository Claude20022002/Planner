// Rôle : une ligne « oui ou non » d'un formulaire : la phrase, l'interrupteur, et l'erreur en dessous quand l'accord manque.
import { Text, View } from 'react-native';
import Bascule from '../ui/Bascule';
import { SousChamp } from './ChampTexte';

export default function Interrupteur({ libelle, valeur, onChanger, erreur, surPlace }) {
  return (
    <View className="gap-1" onLayout={surPlace}>
      <View className="min-h-12 flex-row items-center gap-3">
        <Text className="flex-1 font-texte text-base leading-6 text-lettre">{libelle}</Text>
        <Bascule libelle={libelle} aide={erreur} valeur={valeur} onChanger={onChanger} />
      </View>
      <SousChamp erreur={erreur} />
    </View>
  );
}
