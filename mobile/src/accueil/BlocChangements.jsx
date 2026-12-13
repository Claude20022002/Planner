// Rôle : changements récents sur l'accueil (reports, annulations) : jusqu'à trois alertes dans un seul bloc, la liste complète au toucher.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Bell from 'lucide-react-native/icons/bell';
import { useTheme } from '../theme';
import Apparition from '../ui/Apparition';
import Groupe from '../ui/Groupe';
import Icone from '../ui/Icone';
import Appui from '../ui/Appui';

export const ALERTES_AFFICHEES = 3;

/** `cascade` : clé de l'écran pour l'apparition ; `rang` : rang de la première ligne */
export default function BlocChangements({ alertes, cascade, rang = 0 }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  if (!alertes.length) return null;
  return (
    <View>
      <Text className="px-4 pb-1.5 pt-5 font-moyen text-sm text-lettre-attenuee" accessibilityRole="header">{t('board.changesTitle')}</Text>
      <Groupe>
        {alertes.slice(0, ALERTES_AFFICHEES).map((a, i) => (
          <Apparition key={a.id_notification} cle={cascade} rang={rang + i}>
            <Appui onPress={() => router.push('/alertes')} accessibilityRole="button" className="min-h-[56px] flex-row items-center gap-3 px-4 py-3">
              <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
                <Icone de={Bell} taille={20} couleur={couleurs.accent} />
              </View>
              <View className="flex-1">
                <Text className="font-demi text-base text-lettre">{a.titre}</Text>
                <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={2}>{a.message}</Text>
              </View>
            </Appui>
          </Apparition>
        ))}
      </Groupe>
    </View>
  );
}
