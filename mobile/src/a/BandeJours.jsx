import { I18nManager, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { localeEcran } from '../../../shared/dates.js';
import './textes';
import Appui from './Appui';
import { bandeJours, debutSemaine, finSemaine, plageSemaine } from './jours';
import Pilule from './Pilule';
import { CIBLE, ESPACE, RAYON, useStyleA } from './style';

/**
 * Bande des sept jours de Maintenant (question 6) : « Semaine précédente » et « Semaine suivante »
 * en boutons texte, en petit texte pour tenir sur une ligne (choix de Whissy du 10 déc.), chacun
 * avec sa flèche (inversée de droite à gauche, RI-42) ; puis les sept jours. Le jour affiché est
 * sur fond d'accent ; aujourd'hui est souligné et nommé pour le lecteur d'écran. À 320 dp ou à 200 %, la bande défile de côté plutôt
 * que de rétrécir les jours sous 48 dp ; elle déborde alors la marge de l'écran (`marge`) pour
 * défiler jusqu'au bord, au lieu d'être coupée net.
 * Au-dessus, les dates de la semaine (« 7–13 décembre », A12) et, dès qu'on regarde un autre jour,
 * « Aujourd'hui » (A13). Sous le numéro, un point pour les jours qui ont cours ; les autres sont en
 * texte atténué, qui garde 4,5:1 (A11). Le lecteur d'écran dit « des cours » ou « aucun cours ».
 * `joursAvecCours` : un Set de dates, ou null tant que la semaine n'est pas lue (rien n'est atténué).
 */

const formatJour = (date, langue, options) => {
  const [a, m, j] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(localeEcran(langue), { timeZone: 'UTC', ...options }).format(new Date(Date.UTC(a, m - 1, j)));
};

export default function BandeJours({ choisi, aujourdhui, onChoisir, onSemaine, joursAvecCours = null, marge = ESPACE.m }) {
  const { t, i18n } = useTranslation();
  const { textes, palette } = useStyleA();
  const jours = bandeJours(choisi, aujourdhui);
  const [Avant, Apres] = I18nManager.isRTL ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];
  const plage = plageSemaine(debutSemaine(choisi), finSemaine(choisi), localeEcran(i18n.language));

  return (
    <View style={styles.bande}>
      <View style={styles.tete}>
        <Text style={[textes.petitFort, styles.plage]}>{plage}</Text>
        {choisi !== aujourdhui ? <Pilule variante="texte" petite icone={CalendarCheck} libelle={t('a.jours.revenir')} onPress={() => onChoisir(aujourdhui)} /> : null}
      </View>
      <View style={styles.semaines}>
        <Pilule variante="texte" petite icone={Avant} libelle={t('a.jours.precedente')} onPress={() => onSemaine(-1)} />
        <Pilule variante="texte" petite icone={Apres} iconeApres libelle={t('a.jours.suivante')} onPress={() => onSemaine(1)} style={styles.suivante} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -marge }} contentContainerStyle={[styles.jours, { paddingHorizontal: marge }]}>
        {jours.map((j) => {
          const cours = joursAvecCours ? joursAvecCours.has(j.date) : null;
          const couleur = j.choisi ? palette.surAccent : j.aujourdhui ? palette.accent : cours === false ? palette.texteAttenue : palette.texte;
          const lecture = [
            formatJour(j.date, i18n.language, { weekday: 'long', day: 'numeric', month: 'long' }),
            j.aujourdhui && t('a.jours.aujourdhui'),
            cours === null ? null : t(cours ? 'a.jours.avecCours' : 'a.jours.sansCours'),
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <Appui
              key={j.date}
              onPress={() => onChoisir(j.date)}
              accessibilityLabel={lecture}
              accessibilityState={{ selected: j.choisi }}
              style={[styles.jour, { backgroundColor: j.choisi ? palette.accent : palette.surface }]}
            >
              <Text style={[textes.petit, { color: couleur }]}>{formatJour(j.date, i18n.language, { weekday: 'short' })}</Text>
              <Text style={[textes.titreCarte, styles.numero, { color: couleur }]}>{j.numero}</Text>
              <View style={styles.marques}>
                {cours ? <View style={[styles.point, { backgroundColor: couleur }]} /> : null}
                {j.aujourdhui ? <View style={[styles.trait, { backgroundColor: couleur }]} /> : null}
              </View>
            </Appui>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bande: { gap: ESPACE.xs },
  tete: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: ESPACE.s },
  plage: { flexShrink: 1, paddingVertical: ESPACE.xs },
  semaines: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  // Passée à la ligne (320 dp, 200 %), « Semaine suivante » reste en fin de ligne, du côté de sa flèche
  suivante: { marginStart: 'auto' },
  jours: { gap: ESPACE.xs, paddingVertical: ESPACE.xs },
  jour: { minWidth: CIBLE, borderRadius: RAYON.petit, alignItems: 'center', paddingVertical: ESPACE.s, paddingHorizontal: ESPACE.xs },
  numero: { fontVariant: ['tabular-nums'] },
  // Point des jours qui ont cours, trait sous aujourd'hui : côte à côte, à hauteur fixe (rien ne saute)
  marques: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 6, marginTop: ESPACE.xs },
  point: { width: 5, height: 5, borderRadius: 3 },
  trait: { width: 12, height: 2, borderRadius: 1 },
});
