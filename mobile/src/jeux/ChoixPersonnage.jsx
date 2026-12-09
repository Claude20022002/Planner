// Rôle : choix du personnage, les douze figures, celui du joueur entouré.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { AVATARS } from '../../../shared/jeux/avatars.js';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import Feuille from '../verre/Feuille';
import Personnage from './Personnage';

export default function ChoixPersonnage({ visible, actuel, choisir, fermer }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  if (!visible) return null;

  return (
    <Feuille fermer={fermer}>
      <View className="flex-row items-center pl-4 pr-1 pt-1">
        <Text className="flex-1 font-demi text-xl text-lettre" accessibilityRole="header">{t('app.jeux.personnage')}</Text>
        <Appui onPress={fermer} accessibilityRole="button" accessibilityLabel={t('app.commun.fermer')} className="h-12 w-12 items-center justify-center">
          <Icone de={X} taille={22} couleur={couleurs.lettre} />
        </Appui>
      </View>
      <View className="flex-row flex-wrap justify-center gap-2.5 px-3 pt-2" accessibilityRole="radiogroup">
        {AVATARS.map((avatar, i) => {
          const actif = avatar === actuel;
          return (
            <Appui
              key={avatar}
              onPress={() => choisir(avatar)}
              accessibilityRole="radio"
              accessibilityState={{ checked: actif }}
              accessibilityLabel={t('app.jeux.personnageN', { n: i + 1 })}
              className={`h-[72px] w-[72px] items-center justify-center rounded-petit border-2 bg-cellule ${actif ? 'border-accent' : 'border-transparent'}`}
            >
              <Personnage avatar={avatar} taille={52} />
            </Appui>
          );
        })}
      </View>
      <Text className="px-4 pt-3.5 text-center font-texte text-sm text-lettre-attenuee">{t('app.jeux.creditKenney')}</Text>
    </Feuille>
  );
}
