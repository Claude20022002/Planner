// Rôle : bloc des liens de l'école. Une liste vide ne montre rien.
import { ScrollView, Text, View } from 'react-native';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { useTheme } from '../theme';

const nomLu = (lien) => [lien.titre, lien.domaine].filter(Boolean).join(', ');

function LienExterne(props) {
  const Pictogramme = require('lucide-react-native/icons/external-link').default;
  return <Pictogramme {...props} />;
}

export default function BlocLiens({ liens, titre, onOuvrir }) {
  const { couleurs } = useTheme();
  if (!liens?.length) return null;
  return (
    <View>
      <Text className="px-4 pb-2 pt-4 font-demi text-base text-lettre" accessibilityRole="header">{titre}</Text>
      <ScrollView horizontal contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">
        {liens.map((lien) => (
          <Appui
            key={lien.uid}
            onPress={() => onOuvrir(lien.adresse)}
            accessibilityRole="link"
            accessibilityLabel={nomLu(lien)}
            className="w-44 min-h-11 gap-1 rounded-petit border border-filet bg-cellule p-3"
          >
            <Icone de={LienExterne} taille={18} couleur={couleurs.accent} />
            {lien.titre ? <Text className="font-demi text-base text-lettre" numberOfLines={2}>{lien.titre}</Text> : null}
            <Text className="font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{lien.domaine}</Text>
          </Appui>
        ))}
      </ScrollView>
    </View>
  );
}
