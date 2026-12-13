// Rôle : afficher les changements proches et ouvrir leur jour dans le planning ; fond teinté de la couleur d'état, pour qu'ils se remarquent en tête d'Aujourd'hui.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { CIBLE_TACTILE, fondStatut, useTheme } from '../theme';
import { useAnnonceIphone } from '../ui/annoncer';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { changementsProches } from './bandeau';

const TEXTES = 'app.alertes.bandeau';

export default function BandeauChangements({ alertes, maintenant }) {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const { couleurs } = theme;
  const lignes = changementsProches(alertes, maintenant).map((changement) => {
    const titre = t(TEXTES + '.' + changement.jour, { changement: t(TEXTES + '.' + changement.type) });
    const libelle = [titre, changement.detail].filter(Boolean).join('. ');
    return { ...changement, titre, libelle };
  });
  useAnnonceIphone(lignes.map(({ libelle }) => libelle).join('\n'));

  return (
    <View accessibilityLiveRegion="polite" collapsable={false}>
      {lignes.length > 0 ? (
        <View className="mx-4 my-2 gap-2">
          {lignes.map(({ id, type, titre, detail, libelle, ecran }) => {
            const annulation = type === 'annulation';
            return (
              <Appui
                key={id}
                onPress={() => router.push(ecran)}
                accessibilityRole="button"
                accessibilityLabel={libelle}
                accessibilityHint={t(TEXTES + '.ouvrir')}
                className={'flex-row items-center gap-3 rounded-petit border-2 px-3 py-2 ' + (annulation ? 'border-annule' : 'border-reporte')}
                style={{ minHeight: CIBLE_TACTILE, backgroundColor: fondStatut(theme, annulation ? 'annule' : 'reporte') }}
              >
                <Icone de={annulation ? CalendarX : TriangleAlert} couleur={annulation ? couleurs.annule : couleurs.reporte} />
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre">{titre}</Text>
                  {detail ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
                </View>
                <Icone de={ChevronRight} taille={16} couleur={couleurs.lettreAttenuee} />
              </Appui>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
