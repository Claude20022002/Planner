// Rôle : « Où est la salle ? » — bâtiment et étage lus sur la séance ; rien si l’info manque.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import MapPin from 'lucide-react-native/icons/map-pin';
import { useTheme } from '../theme';
import Icone from '../ui/Icone';
import LigneTrajet from './LigneTrajet';
import { infoSalle, libelleSalle } from './salle';
import { textesEtudes } from './textes';

/**
 * Bloc à placer dans le détail d’un cours. `seance` : ligne normalisée (toBoardSession) ou brute.
 */
export default function BlocSalle({ seance }) {
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const tx = textesEtudes(i18n.language).salle;
  const info = infoSalle(seance);
  const libelle = libelleSalle(info || seance, tx);
  if (!libelle) return null;

  return (
    <View className="bg-cellule rounded-petit px-4 py-3 flex-row items-start gap-3">
      <View className="w-10 h-10 rounded-pilule bg-fond items-center justify-center">
        <Icone de={MapPin} couleur={couleurs.accent} />
      </View>
      <View className="flex-1">
        <Text className="text-lettre font-demi text-base" accessibilityRole="header">{tx.titre}</Text>
        <Text className="text-lettre-attenuee font-texte text-sm mt-0.5">{libelle}</Text>
        <LigneTrajet seance={seance} />
      </View>
    </View>
  );
}
