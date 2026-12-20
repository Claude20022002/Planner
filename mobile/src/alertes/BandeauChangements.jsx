// Rôle : afficher les changements proches et ouvrir leur jour dans le planning ; carte sur la surface des cartes, tuile de date et pastille dans la couleur d'état, comme un rappel d'événement (lot 13p).
import { I18nManager, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { SEUIL_LISTE } from '../semaine/repli';
import { CIBLE_TACTILE, useTheme } from '../theme';
import { useAnnonceIphone } from '../ui/annoncer';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import TuileDate from '../ui/TuileDate';
import { ICONES_PASTILLES } from './icones';
import { changementsProches } from './bandeau';

const TEXTES = 'app.alertes.bandeau';
const PASTILLE_DU_TYPE = { annulation: 'annulee', report: 'report', salle: 'salle', modification: 'modifiee' };

export default function BandeauChangements({ alertes, maintenant }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const { fontScale } = useWindowDimensions();
  // À partir de 1,3 le texte n'est plus coupé : rien ne se perd à 200 %
  const coupe = (fontScale || 1) < SEUIL_LISTE;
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
          {lignes.map(({ id, type, titre, cours, message, date, libelle, ecran }) => {
            const couleur = type === 'annulation' ? couleurs.annule : couleurs.reporte;
            return (
              <Appui
                key={id}
                onPress={() => router.push(ecran)}
                accessibilityRole="button"
                accessibilityLabel={libelle}
                accessibilityHint={t(TEXTES + '.ouvrir')}
                className="flex-row items-center gap-3 rounded-carte px-3 py-3"
                style={{ minHeight: CIBLE_TACTILE, backgroundColor: couleurs.cellule }}
              >
                <TuileDate date={date} couleur={couleur} pastille={ICONES_PASTILLES[PASTILLE_DU_TYPE[type]]} fondCarte={couleurs.cellule} />
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre" numberOfLines={coupe ? 1 : undefined}>{titre}</Text>
                  {cours ? <Text className="font-texte text-sm text-lettre" numberOfLines={coupe ? 1 : undefined}>{cours}</Text> : null}
                  {message ? <Text className="mt-1 font-texte text-sm text-lettre-attenuee" numberOfLines={coupe ? 2 : undefined}>{message}</Text> : null}
                </View>
                <View style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>
                  <Icone de={ChevronRight} taille={16} couleur={couleurs.lettreAttenuee} />
                </View>
              </Appui>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
