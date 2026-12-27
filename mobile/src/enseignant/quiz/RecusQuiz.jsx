// Rôle : reçu d'un quiz donné à plusieurs classes (MOB-25, lot A) : chaque classe avec son code, qui ouvre ses copies.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import Icone from '../../ui/Icone';
import { compte } from './compte';

export default function RecusQuiz({ recus }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View className="gap-3 pt-4">
      <Text className="px-4 font-demi text-base text-lettre">{compte(t, 'app.quizProf.donneA', recus.length)}</Text>
      <Text className="px-4 font-texte text-base text-lettre">{t('app.quizProf.codeAide')}</Text>
      <Groupe>
        {recus.map(({ groupe, code, chemin }) => (
          <Appui key={groupe.id} onPress={() => router.push(chemin)} accessibilityRole="button" accessibilityLabel={`${groupe.nom}, ${t('app.quizProf.codeEst', { code: String(code).split('').join(' ') })}`} className="min-h-[64px] flex-row items-center gap-3 px-4 py-3">
            <View className="flex-1">
              <Text className="font-demi text-base text-lettre">{groupe.nom}</Text>
              <Text className="font-texte text-base text-lettre">{t('app.quizProf.codeEst', { code })}</Text>
            </View>
            <Icone de={ChevronRight} taille={20} />
          </Appui>
        ))}
      </Groupe>
    </View>
  );
}
