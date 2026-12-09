// Rôle : carte vers les offres de stage publiées par l'école. La publication reste sur le site.
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Briefcase from 'lucide-react-native/icons/briefcase';
import LigneMenu from '../ui/LigneMenu';

export default function CarteOffresStage() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <View className="mx-4 mb-3">
      <LigneMenu icone={Briefcase} titre={t('app.stages.titre')} aide={t('app.stages.resume')} onPress={() => router.push('/stage/offres')} />
    </View>
  );
}
