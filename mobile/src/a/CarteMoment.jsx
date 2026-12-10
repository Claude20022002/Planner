import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import ScanLine from 'lucide-react-native/icons/scan-line';
import { useTranslation } from 'react-i18next';
import { formatDayLabel } from '../../../shared/session.js';
import './textes';
import Carte from './Carte';
import GrandChiffre from './GrandChiffre';
import Pilule from './Pilule';
import { COURBE, DUREE, ESPACE, RAYON, useStyleA } from './style';

/**
 * Carte du moment de Maintenant (questions 4 et 7) : pleine largeur, fond d'accent atténué, sans
 * bordure ; un grand chiffre ou un grand titre, une ligne de contexte, une seule action. Elle lit
 * le résultat de moment.js. Pendant un cours, l'action est « Scanner la présence », sous un trait
 * de progression fin et « encore 18 min » (A1 : le trait ne dit rien que le texte ne dise, RI-20).
 * Après le dernier cours : « Demain 09:00 » et le cours (A4).
 * Entrée : fondu et montée de 8 dp en `duree` (200 ms), une fois ; mouvement réduit : rien.
 * `actions` : { scanner, seance(s), devoir(d), nouveautes, jour(date) }.
 */

const COURBE_A = Easing.bezier(...COURBE);

const lieu = (t, s) => (s.aDistance ? t('a.seance.aDistance') : s.room ? t('a.seance.salle', { salle: s.room }) : null);

const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** Trait de progression fin, et le temps qui reste en mots ; le lecteur d'écran lit le texte seul */
function Progression({ part, texte }) {
  const { palette, textes } = useStyleA();
  return (
    <View style={styles.progression}>
      <View style={[styles.rail, { backgroundColor: palette.filet }]} importantForAccessibility="no" accessibilityElementsHidden>
        <View style={[styles.rempli, { width: `${Math.round(part * 100)}%`, backgroundColor: palette.accent }]} />
      </View>
      <Text style={textes.petitFort}>{texte}</Text>
    </View>
  );
}

function Contenu({ moment: m, actions }) {
  const { t, i18n } = useTranslation();
  const { textes } = useStyleA();
  const s = m.seance;

  switch (m.type) {
    case 'enCours':
      return (
        <>
          <Text style={textes.petitFort}>{t('a.moment.enCours')}</Text>
          <Text style={textes.titre}>{s.course}</Text>
          <Progression part={m.progression} texte={t('a.moment.encore', { count: m.reste })} />
          <Text style={textes.texte}>{[t('a.moment.jusqua', { heure: s.endLabel }), lieu(t, s)].filter(Boolean).join(' · ')}</Text>
          <Pilule icone={ScanLine} libelle={t('a.moment.scannerPresence')} onPress={actions.scanner} />
        </>
      );
    case 'prochain':
      return (
        <>
          <Text style={textes.petitFort}>{t('a.moment.prochain')}</Text>
          {m.proche ? (
            <GrandChiffre avant={t('a.moment.dans')} valeur={m.minutes} unite={t('a.moment.minutes')} lecture={t('a.moment.dansMinutes', { count: m.minutes })} />
          ) : (
            <GrandChiffre valeur={s.startLabel} lecture={t('a.moment.aHeure', { heure: s.startLabel })} />
          )}
          <Text style={textes.titre}>{s.course}</Text>
          <Text style={textes.texte}>{[lieu(t, s), s.teacher].filter(Boolean).join(' · ')}</Text>
          <Pilule libelle={t('a.moment.voirSeance')} onPress={() => actions.seance(s)} />
        </>
      );
    case 'devoir':
      return (
        <>
          <Text style={textes.petitFort}>{t('a.moment.devoir')}</Text>
          <GrandChiffre avant={t('a.moment.dans')} valeur={m.heures} unite={t('a.moment.heures')} lecture={t('a.moment.dansHeuresLong', { count: m.heures })} />
          <Text style={textes.titre}>{m.devoir.titre}</Text>
          <Pilule libelle={t('a.moment.ouvrirDevoir')} onPress={() => actions.devoir(m.devoir)} />
        </>
      );
    case 'nouveautes':
      return (
        <>
          <GrandChiffre valeur={m.nombre} unite={t('a.moment.nouveautes', { count: m.nombre })} />
          {m.derniere?.titre ? <Text style={textes.titreCarte}>{m.derniere.titre}</Text> : null}
          <Pilule libelle={t('a.moment.lire')} onPress={actions.nouveautes} />
        </>
      );
    case 'prochainJour':
      return (
        <>
          <Text style={textes.petitFort}>{t(m.coursAujourdhui ? 'a.moment.finiAujourdhui' : 'a.moment.aucunAujourdhui')}</Text>
          <Text style={textes.titre}>
            {m.demain ? t('a.moment.demain', { heure: s.startLabel }) : t('a.moment.leJour', { jour: majuscule(formatDayLabel(m.date, i18n.language)), heure: s.startLabel })}
          </Text>
          <Text style={textes.texte}>{[s.course, lieu(t, s)].filter(Boolean).join(' · ')}</Text>
          <Pilule libelle={t('a.moment.voirSeance')} onPress={() => actions.jour(m.date)} />
        </>
      );
    default:
      return (
        <>
          <Text style={textes.titre}>{t('a.moment.rien')}</Text>
          <Text style={textes.attenue}>{t('a.moment.rienTexte')}</Text>
        </>
      );
  }
}

export default function CarteMoment({ moment, actions }) {
  const reduire = useReducedMotion();
  const entree = useSharedValue(reduire ? 1 : 0);

  useEffect(() => {
    if (!reduire) entree.value = withTiming(1, { duration: DUREE.normale, easing: COURBE_A });
  }, [reduire, entree]);

  const anime = useAnimatedStyle(() => ({ opacity: entree.value, transform: [{ translateY: (1 - entree.value) * ESPACE.s }] }));

  return (
    <Animated.View style={anime}>
      <Carte teintee style={styles.carte}>
        <View style={styles.contenu} accessibilityLiveRegion="polite">
          <Contenu moment={moment} actions={actions} />
        </View>
      </Carte>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  carte: { padding: ESPACE.l },
  contenu: { gap: ESPACE.s },
  progression: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: ESPACE.s, rowGap: ESPACE.xs },
  rail: { flexGrow: 1, flexBasis: 120, height: 4, borderRadius: RAYON.pilule, overflow: 'hidden' },
  rempli: { height: 4, borderRadius: RAYON.pilule },
});
