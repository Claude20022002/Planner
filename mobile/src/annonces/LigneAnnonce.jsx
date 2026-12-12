// Rôle : une annonce dans une liste groupée (Alertes, toutes les annonces) : le point « non lue », le titre, le début du texte, la cible et la date.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { textesAlertes } from '../alertes/liste';
import { jourEtHeure } from '../quand';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

export default function LigneAnnonce({ annonce: a, onPress }) {
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const libelle = [a.lu_le ? null : textesAlertes(i18n.language).enTete, a.titre, a.cible].filter(Boolean).join('. ');
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="flex-row items-start gap-3 px-4 py-3">
      <View className={`mt-1.5 h-2 w-2 rounded-pilule ${a.lu_le ? '' : 'bg-accent'}`} />
      <View className="flex-1">
        <Text className={`text-base text-lettre ${a.lu_le ? 'font-texte' : 'font-demi'}`} numberOfLines={2}>{a.titre}</Text>
        {a.corps ? <Text className="mt-0.5 font-texte text-sm leading-5 text-lettre-attenuee" numberOfLines={2}>{a.corps}</Text> : null}
        {a.cible ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee">{a.cible}</Text> : null}
        <Text className="font-texte text-sm text-lettre-attenuee">{jourEtHeure(a.date, i18n.language)}</Text>
      </View>
      <Icone de={ChevronRight} taille={20} couleur={couleurs.lettreAttenuee} />
    </Appui>
  );
}
