// Rôle : un réglage « oui ou non » du Compte : son nom, ce qu'il change, et l'interrupteur.
import { Text, View } from 'react-native';
import Bascule from '../ui/Bascule';

export default function LigneBascule({ titre, aide, valeur, onChanger, desactive }) {
  return (
    <View className="min-h-12 flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="font-texte text-base text-lettre">{titre}</Text>
        <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{aide}</Text>
      </View>
      <Bascule libelle={titre} valeur={valeur} onChanger={onChanger} desactive={desactive} />
    </View>
  );
}
