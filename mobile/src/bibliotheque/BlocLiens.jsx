// Rôle : bloc des liens de l'école. Une liste vide ne montre rien.
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';

const nomLu = (lien) => [lien.titre, lien.domaine].filter(Boolean).join(', ');

export default function BlocLiens({ liens, titre, onOuvrir }) {
  if (!liens?.length) return null;
  return (
    <View>
      <Text className="px-4 pb-2 pt-4 font-demi text-base text-lettre" accessibilityRole="header">{titre}</Text>
      {liens.map((lien) => (
        <Appui
          key={lien.uid}
          onPress={() => onOuvrir(lien.adresse)}
          accessibilityRole="link"
          accessibilityLabel={nomLu(lien)}
          className="mx-4 min-h-11 justify-center border-b border-filet py-2"
        >
          {lien.titre ? <Text className="font-demi text-base leading-6 text-lettre">{lien.titre}</Text> : null}
          <Text className="font-texte text-sm text-lettre-attenuee">{lien.domaine}</Text>
        </Appui>
      ))}
    </View>
  );
}
