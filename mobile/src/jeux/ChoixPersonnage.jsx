// Rôle : choix du personnage, les douze figures, celui du joueur entouré.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AVATARS } from '../../../shared/jeux/avatars.js';
import Appui from '../ui/Appui';
import Feuille from '../verre/Feuille';
import Personnage from './Personnage';

export default function ChoixPersonnage({ visible, actuel, choisir, fermer }) {
  const { t } = useTranslation();
  if (!visible) return null;

  return (
    <Feuille titre={t('app.jeux.personnage')} fermer={fermer}>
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
