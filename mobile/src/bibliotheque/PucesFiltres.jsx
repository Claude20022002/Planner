// Rôle : filtres choisis dans la Bibliothèque, visibles sans rouvrir le panneau (G8-4) : une puce chacun, qui le retire au toucher.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** `filtres` : [{ cle, nom, onRetirer }], déjà limités à ceux qui sont choisis */
export default function PucesFiltres({ filtres }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  if (!filtres.length) return null;
  return (
    <View className="mx-4 mt-2 flex-row flex-wrap gap-2">
      {filtres.map(({ cle, nom, onRetirer }) => (
        <Appui key={cle} onPress={onRetirer} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.retirerFiltre', { nom })} className="min-h-12 flex-row items-center gap-2 rounded-pilule bg-cellule ps-4 pe-3">
          <Text className="shrink font-texte text-base text-lettre">{nom}</Text>
          <Icone de={X} taille={18} couleur={couleurs.lettreAttenuee} />
        </Appui>
      ))}
    </View>
  );
}
