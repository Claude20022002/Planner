// Rôle : la barre du bas de l'éditeur de quiz (MOB-25, lot B) : « Question » toujours à portée, « Donner aux étudiants », ou « Fermer le clavier » quand il est ouvert.
import { Keyboard, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Plus from 'lucide-react-native/icons/plus';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import ErreurAction from '../../../ui/ErreurAction';
import Icone from '../../../ui/Icone';

/** `erreur` : pourquoi la carte ouverte ne se ferme pas ; `nonPret` : pourquoi le quiz ne peut pas être donné (sans lui, « Donner » est là). */
export default function PiedQuestions({ clavier, erreur, nonPret, vide, onAjouter, onDonner }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const margeBas = useSafeAreaInsets().bottom;
  return (
    <View className="gap-2 border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: clavier ? 8 : margeBas + 12 }}>
      <ErreurAction>{erreur}</ErreurAction>
      {nonPret && !vide && !clavier ? <Text className="font-texte text-sm leading-5 text-lettre" accessibilityLiveRegion="polite">{nonPret}</Text> : null}
      <View className={`flex-row flex-wrap gap-3 ${clavier ? 'justify-between' : ''}`}>
        <Appui onPress={onAjouter} accessibilityRole="button" accessibilityLabel={t('app.quizProf.ajouter')} exterieur={clavier ? '' : 'grow'} className="min-h-12 flex-row items-center justify-center gap-2 rounded-petit border border-filet px-4">
          <Icone de={Plus} taille={20} couleur={couleurs.accent} />
          <Text className="font-demi text-base text-accent">{t('app.quizProf.question')}</Text>
        </Appui>
        {clavier ? (
          <Appui onPress={() => Keyboard.dismiss()} accessibilityRole="button" accessibilityLabel={t('app.quizProf.fermerClavier')} className="min-h-12 justify-center px-3">
            <Text className="font-demi text-base text-accent">{t('app.quizProf.fermerClavier')}</Text>
          </Appui>
        ) : null}
        {nonPret || clavier ? null : <BoutonEnvoi titre={t('app.quizProf.donner')} onPress={onDonner} classe="grow" />}
      </View>
    </View>
  );
}
