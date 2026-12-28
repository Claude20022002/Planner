// Rôle : la liste des types de question (MOB-25, lot B) : une icône, un nom, une phrase ; ceux qui ne se posent pas en direct le disent.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Check from 'lucide-react-native/icons/check';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';
import Defilement from '../../../verre/Defilement';
import Feuille from '../../../verre/Feuille';
import { TYPES_TELEPHONE, sePoseEnDirect } from '../question';
import { iconeDuType } from './typesQuestion';

/** `valeur` : le type de la carte ouverte ; sans elle, la feuille ajoute une question. */
export default function FeuilleTypes({ visible, fermer, valeur = null, onChoisir }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  if (!visible) return null;
  const titre = t(valeur ? 'app.quizProf.type' : 'app.quizProf.ajouter');
  return (
    <Feuille visible fermer={fermer} titre={titre} style={{ maxHeight: '90%' }}>
      <Defilement style={{ flexShrink: 1 }}>
        <View accessibilityRole={valeur ? 'radiogroup' : undefined} accessibilityLabel={titre}>
          {TYPES_TELEPHONE.map((type) => {
            const nom = t(`app.quizProf.types.${type}`);
            const aide = [t(`app.quizProf.typesAide.${type}`), sePoseEnDirect(type) ? '' : t('app.quizProf.pasEnDirect')].filter(Boolean).join(' ');
            return (
              <Appui
                key={type}
                onPress={() => { onChoisir(type); fermer(); }}
                accessibilityRole={valeur ? 'radio' : 'button'}
                accessibilityState={valeur ? { checked: type === valeur } : undefined}
                accessibilityLabel={`${nom}. ${aide}`}
                className="min-h-[64px] flex-row items-center gap-4 px-4 py-2"
              >
                <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
                  <Icone de={iconeDuType(type)} couleur={couleurs.accent} />
                </View>
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre">{nom}</Text>
                  <Text className="font-texte text-sm text-lettre-attenuee">{aide}</Text>
                </View>
                {type === valeur ? <Icone de={Check} taille={20} couleur={couleurs.accent} /> : null}
              </Appui>
            );
          })}
        </View>
      </Defilement>
    </Feuille>
  );
}
