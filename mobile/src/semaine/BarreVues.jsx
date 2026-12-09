// Rôle : barre de vues du Planning (Jour, Liste, Semaine, Mois) en pilules, puis la période affichée avec ses flèches et le retour à aujourd'hui (avenant 2, § 10).
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { VUES } from './usePlanning';

const SEMAINE = ['app.semaine.precedente', 'app.semaine.suivante'];
const NAVIGATION = { jour: ['app.semaine.jourPrecedent', 'app.semaine.jourSuivant'], liste: SEMAINE, grille: SEMAINE, mois: ['app.semaine.moisPrecedent', 'app.semaine.moisSuivant'] };

/** Changer de vue ou de période est un geste répété : aucun mouvement (avenant 2, § 5) */
export default function BarreVues({ vue, choisirVue, libelle, actuel, avancer, revenir }) {
  const { t } = useTranslation();
  return (
    <View>
      <View className="mx-4 mt-1 flex-row rounded-pilule bg-cellule p-1" accessibilityRole="tablist">
        {VUES.map((v) => {
          const actif = v === vue;
          return (
            <Appui
              key={v}
              exterieur="flex-1"
              onPress={() => choisirVue(v)}
              accessibilityRole="tab"
              accessibilityState={{ selected: actif }}
              className={actif ? 'min-h-[40px] items-center justify-center rounded-pilule bg-accent px-1' : 'min-h-[40px] items-center justify-center rounded-pilule px-1'}
            >
              <Text className={actif ? 'font-demi text-sm text-sur-accent' : 'font-moyen text-sm text-lettre-attenuee'} numberOfLines={1} maxFontSizeMultiplier={1.2}>{t(`app.semaine.vues.${v}`)}</Text>
            </Appui>
          );
        })}
      </View>
      <View className="flex-row items-center px-1 py-1">
        <Fleche icone={ChevronLeft} label={t(NAVIGATION[vue][0])} onPress={() => avancer(-1)} />
        <Text className="flex-1 text-center font-demi text-base text-lettre" accessibilityRole="header" numberOfLines={2}>{libelle}</Text>
        {!actuel ? (
          <Appui onPress={revenir} accessibilityRole="button" className="mr-1 min-h-[32px] justify-center rounded-pilule border border-filet px-3">
            <Text className="font-moyen text-xs text-lettre" maxFontSizeMultiplier={1.2}>{t('app.semaine.aujourdhui')}</Text>
          </Appui>
        ) : null}
        <Fleche icone={ChevronRight} label={t(NAVIGATION[vue][1])} onPress={() => avancer(1)} />
      </View>
    </View>
  );
}

function Fleche({ icone, label, onPress }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ width: 48, height: 48 }} className="items-center justify-center">
      <Icone de={icone} taille={26} />
    </Appui>
  );
}
