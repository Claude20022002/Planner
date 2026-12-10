import { I18nManager, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { localeEcran } from '../../../shared/dates.js';
import './textes';
import Appui from './Appui';
import { bandeJours } from './jours';
import Pilule from './Pilule';
import { CIBLE, ESPACE, RAYON, useStyleA } from './style';

/**
 * Bande des sept jours de Maintenant (question 6) : « Semaine précédente » et « Semaine suivante »
 * en boutons texte, en petit texte pour tenir sur une ligne (choix de Whissy du 10 déc.), chacun
 * avec sa flèche (inversée de droite à gauche, RI-42) ; puis les sept jours. Le jour affiché est
 * sur fond d'accent ; aujourd'hui est souligné et nommé pour le lecteur d'écran. À 320 dp ou à 200 %, la bande défile de côté plutôt
 * que de rétrécir les jours sous 48 dp ; elle déborde alors la marge de l'écran (`marge`) pour
 * défiler jusqu'au bord, au lieu d'être coupée net.
 */

const formatJour = (date, langue, options) => {
  const [a, m, j] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(localeEcran(langue), { timeZone: 'UTC', ...options }).format(new Date(Date.UTC(a, m - 1, j)));
};

export default function BandeJours({ choisi, aujourdhui, onChoisir, onSemaine, marge = ESPACE.m }) {
  const { t, i18n } = useTranslation();
  const { textes, palette } = useStyleA();
  const jours = bandeJours(choisi, aujourdhui);
  const [Avant, Apres] = I18nManager.isRTL ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];

  return (
    <View style={styles.bande}>
      <View style={styles.semaines}>
        <Pilule variante="texte" petite icone={Avant} libelle={t('a.jours.precedente')} onPress={() => onSemaine(-1)} />
        <Pilule variante="texte" petite icone={Apres} iconeApres libelle={t('a.jours.suivante')} onPress={() => onSemaine(1)} style={styles.suivante} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -marge }} contentContainerStyle={[styles.jours, { paddingHorizontal: marge }]}>
        {jours.map((j) => {
          const couleur = j.choisi ? palette.surAccent : j.aujourdhui ? palette.accent : palette.texte;
          const lecture = [formatJour(j.date, i18n.language, { weekday: 'long', day: 'numeric', month: 'long' }), j.aujourdhui && t('a.jours.aujourdhui')].filter(Boolean).join(', ');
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
              <View style={[styles.trait, { backgroundColor: j.aujourdhui ? couleur : 'transparent' }]} />
            </Appui>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bande: { gap: ESPACE.xs },
  semaines: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  // Passée à la ligne (320 dp, 200 %), « Semaine suivante » reste en fin de ligne, du côté de sa flèche
  suivante: { marginStart: 'auto' },
  jours: { gap: ESPACE.xs, paddingVertical: ESPACE.xs },
  jour: { minWidth: CIBLE, borderRadius: RAYON.carte, alignItems: 'center', paddingVertical: ESPACE.s, paddingHorizontal: ESPACE.xs },
  numero: { fontVariant: ['tabular-nums'] },
  trait: { width: 16, height: 2, borderRadius: 1, marginTop: ESPACE.xs },
});
