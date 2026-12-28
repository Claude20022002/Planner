// Rôle : points à vérifier par l'étudiant avant d'envoyer sa copie (COU-17) : une case par point, au-dessus du bouton. Un rappel : rien n'est enregistré ni vérifié par Planner, et l'écran le dit.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Check from 'lucide-react-native/icons/check';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** `coches` : les textes cochés ; un point que l'enseignant corrige redevient donc à cocher. `fige` : la copie est en route. */
export default function PointsAVerifier({ points, coches, fige = false, onChanger }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  if (!points.length) return null;
  return (
    <View className="gap-2">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.remise.points')}</Text>
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t('app.remise.pointsAide')}</Text>
      {points.map((point, i) => {
        const coche = coches.includes(point);
        return (
          <Appui
            key={i}
            onPress={() => onChanger(coche ? coches.filter((c) => c !== point) : [...coches, point])}
            disabled={fige}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: coche, disabled: fige }}
            accessibilityLabel={point}
            className="min-h-12 flex-row items-center gap-3 rounded-commande border border-filet px-3 py-2"
          >
            <View className={`h-6 w-6 items-center justify-center rounded-petit border-2 ${coche ? 'border-accent bg-accent' : 'border-lettre'}`}>
              {coche ? <Icone de={Check} taille={16} couleur={couleurs.surAccent} /> : null}
            </View>
            <Text className="flex-1 font-texte text-base leading-6 text-lettre">{point}</Text>
          </Appui>
        );
      })}
    </View>
  );
}
