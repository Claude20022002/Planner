// Rôle : message clair quand les quiz en direct ne sont pas ouverts pour l'école, avec le chemin des activités.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Message } from '../board/Ecran';
import Appui from '../ui/Appui';

export default function QuizFerme() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View>
      <Message>{t('app.jeux.quizFerme')}</Message>
      <Message discret>{t('app.jeux.quizFermeAide')}</Message>
      <Appui onPress={() => router.replace('/jeux')} accessibilityRole="button" exterieur="mx-4 mt-2 self-center" className="min-h-12 items-center justify-center rounded-pilule bg-accent px-4">
        <Text className="font-demi text-base text-sur-accent">{t('app.activites.titre')}</Text>
      </Appui>
    </View>
  );
}
