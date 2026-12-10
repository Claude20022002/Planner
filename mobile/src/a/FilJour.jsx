import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { toLocalISODate } from '../../../shared/session.js';
import './textes';
import Carte from './Carte';
import { entreeCascade } from './cascade';
import CarteSeance from './CarteSeance';
import { Vide } from './Etats';
import { elementsFil, texteDuree } from './fil';
import { ESPACE, RAYON, useStyleA } from './style';

/**
 * Fil d'un jour dans Maintenant (plan, § 4.2) : d'abord ce qui marque la journée (vacances,
 * jour férié, événement de l'école), puis les examens, puis les séances dans l'ordre. Pas de vue
 * mois : examens et événements s'insèrent dans le fil de leur jour (question 6). Un jour sans
 * rien : la phrase et « Voir le jour suivant ».
 * Entre deux séances, la pause et sa durée (A7) ; aujourd'hui, le repère « maintenant » quand il
 * tombe entre deux séances (A6) : un trait d'accent et le mot, jamais le trait seul (RI-20).
 * Entrée en cascade légère (A23, cascade.js) à chaque jour affiché ; rien en mouvement réduit.
 */

const heure = (h) => (h ? String(h).slice(0, 5) : '');

export default function FilJour({ date, seances = [], examens = [], evenements = [], maintenant, onSeance, onJourSuivant }) {
  const { t } = useTranslation();
  const { textes } = useStyleA();
  const reduire = useReducedMotion();
  const duJour = seances.filter((s) => s.date === date);
  const elements = elementsFil(duJour, maintenant && toLocalISODate(maintenant) === date ? maintenant : null);
  const exams = examens.filter((x) => x.date === date);
  const evts = evenements.filter((e) => e.date_debut <= date && e.date_fin >= date);

  if (!duJour.length && !exams.length && !evts.length) {
    return <Vide message={t('a.fil.vide')} action={onJourSuivant ? t('a.fil.jourSuivant') : null} onAction={onJourSuivant} />;
  }

  const morceaux = [
    ...evts.map((e) => (
      <Carte key={`e${e.id}`}>
        <Text style={textes.petitFort}>{t('a.fil.evenement')}</Text>
        <Text style={textes.titreCarte}>{e.titre}</Text>
        {e.heure_debut ? <Text style={textes.petit}>{`${heure(e.heure_debut)}–${heure(e.heure_fin)}`}</Text> : null}
      </Carte>
    )),
    ...exams.map((x) => (
      <Carte key={`x${x.id}`}>
        <Text style={textes.petitFort}>{t('a.fil.examen')}</Text>
        <Text style={textes.titreCarte}>{x.titre}</Text>
        <Text style={textes.petit}>{[`${heure(x.heure_debut)}–${heure(x.heure_fin)}`, (x.salles ?? []).join(', ')].filter(Boolean).join(' · ')}</Text>
      </Carte>
    )),
    ...elements.map((e, i) => {
      if (e.type === 'pause') return <Pause key={`p${i}`} minutes={e.minutes} />;
      if (e.type === 'maintenant') return <Repere key="maintenant" />;
      const s = e.seance;
      return <CarteSeance key={s.id} seance={s} maintenant={maintenant} onPress={onSeance ? () => onSeance(s) : undefined} />;
    }),
  ];

  return (
    <View style={styles.fil}>
      {morceaux.map((m, rang) => (
        <Animated.View key={m.key} entering={reduire ? undefined : entreeCascade(rang)}>
          {m}
        </Animated.View>
      ))}
    </View>
  );
}

/** « pause 15 min », « pause 1 h 30 », en petit, entre les deux cartes */
function Pause({ minutes }) {
  const { t } = useTranslation();
  const { textes } = useStyleA();
  return <Text style={[textes.petit, styles.pause]}>{t('a.fil.pause', { duree: texteDuree(t, { heures: Math.floor(minutes / 60), minutes: minutes % 60 }) })}</Text>;
}

/** Repère « maintenant » : le mot en accent, puis un trait fin jusqu'au bout de la ligne */
function Repere() {
  const { t } = useTranslation();
  const { palette, textes } = useStyleA();
  return (
    <View style={styles.repere}>
      <Text style={[textes.petitFort, { color: palette.accent }]}>{t('a.fil.maintenant')}</Text>
      <View style={[styles.trait, { backgroundColor: palette.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fil: { gap: ESPACE.s },
  pause: { paddingHorizontal: ESPACE.m },
  repere: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.s, paddingHorizontal: ESPACE.m },
  trait: { flex: 1, height: 2, borderRadius: RAYON.pilule },
});
