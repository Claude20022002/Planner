// Rôle : vue Jour du Planning (avenant 2, § 10) : bande des six jours de la semaine affichée en pastilles, puis le détail du jour choisi.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { toLocalISODate } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import Appui from '../ui/Appui';
import DetailJour from './DetailJour';
import { evenementsDuJour, examensDuJour, joursDeCours, seancesDuJour } from './jour';

/**
 * Changer de jour est un geste répété : ni animation ni vibration (règle de mouvement, avenant 2 § 5).
 * Les données sont celles de la semaine (clé `semaine.<lundi>`) : la vue marche hors ligne grâce au préchargement.
 */
export default function VueJour({ lundi, jourChoisi, choisir, seances, evenements = [], examens = [], onSeance, cascade = null }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  const aujourdhui = toLocalISODate(maintenantEcole());
  return (
    <View>
      <View className="flex-row gap-1.5 px-4 pb-3 pt-1" accessibilityRole="tablist">
        {joursDeCours(lundi).map((iso) => {
          const date = new Date(`${iso}T12:00:00`);
          const choisi = iso === jourChoisi;
          const nb = seancesDuJour(seances, iso).length;
          const autre = examensDuJour(examens, iso).length + evenementsDuJour(evenements, iso).length > 0;
          return (
            <Appui
              key={iso}
              onPress={() => choisir(iso)}
              exterieur="flex-1"
              accessibilityRole="tab"
              accessibilityState={{ selected: choisi }}
              accessibilityLabel={`${date.toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}, ${t('app.semaine.nbSeances', { count: nb })}`}
              className={choisi ? 'min-h-[68px] items-center justify-center gap-0.5 rounded-pilule bg-accent py-2' : 'min-h-[68px] items-center justify-center gap-0.5 rounded-pilule bg-cellule py-2'}
            >
              <Text className={choisi ? 'font-moyen text-xs capitalize text-sur-accent' : 'font-moyen text-xs capitalize text-lettre-attenuee'} maxFontSizeMultiplier={1.2}>
                {date.toLocaleDateString(langue, { weekday: 'short' }).replace('.', '')}
              </Text>
              <Text className={choisi ? 'font-gras text-lg text-sur-accent' : iso === aujourdhui ? 'font-gras text-lg text-accent' : 'font-gras text-lg text-lettre'} maxFontSizeMultiplier={1.2}>
                {date.getDate()}
              </Text>
              <View className={choisi ? 'h-1.5 w-1.5 rounded-pilule bg-sur-accent' : nb || autre ? 'h-1.5 w-1.5 rounded-pilule bg-lettre-attenuee' : 'h-1.5 w-1.5 rounded-pilule'} />
            </Appui>
          );
        })}
      </View>
      <DetailJour jour={jourChoisi} seances={seances} evenements={evenements} examens={examens} onSeance={onSeance} titre={false} cascade={cascade} />
    </View>
  );
}
