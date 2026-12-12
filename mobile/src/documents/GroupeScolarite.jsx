// Rôle : groupe Scolarité du Compte. Une ligne, Mes documents.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { textesDemandes } from './demandes';

export default function GroupeScolarite() {
  const { couleurs } = useTheme();
  const { i18n } = useTranslation();
  const router = useRouter();
  const tx = textesDemandes(i18n.language);
  return (
    <View className="mx-4 mt-6 overflow-hidden rounded-petit bg-cellule">
      <Text className="px-4 pt-3 font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{tx.scolarite}</Text>
      <Appui
        onPress={() => router.push('/documents')}
        accessibilityRole="button"
        accessibilityLabel={`${tx.titre}. ${tx.aide}`}
        className="min-h-12 flex-row items-center gap-3 px-4 py-3"
      >
        <View className="flex-1">
          <Text className="font-texte text-base text-lettre">{tx.titre}</Text>
          <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{tx.aide}</Text>
        </View>
        <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
      </Appui>
    </View>
  );
}
