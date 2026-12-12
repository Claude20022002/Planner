import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CalendarClock from 'lucide-react-native/icons/calendar-clock';
import CalendarSync from 'lucide-react-native/icons/calendar-sync';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import { couleurStatut, useTheme } from '../theme';
import './textes';
import Carte from './Carte';
import PointCours from './PointCours';
import { casseNormale, duree, lieuSeance, texteDuree } from './fil';
import { ESPACE, TAILLES, useStyleA, useTailleIcone } from './style';

/**
 * Une séance dans le fil du jour (plan, § 4.2) : l'heure en grand en début de ligne, puis la
 * matière, la salle, le type et l'enseignant. Un changement porte toujours un mot (« déplacé »,
 * « annulé », « à reprogrammer ») et son icône, dans la couleur de son statut, jamais la couleur
 * seule (RI-20).
 * Une séance passée porte « terminé » et passe en tons atténués, qui gardent 4,5:1 (une opacité
 * réduite aurait fait tomber le contraste) ; déplacée et passée, elle porte les deux mots.
 * Texte très agrandi : l'heure passe au-dessus.
 * La durée sous les heures (A8) ; l'enseignant en casse normale (A9) ; salle, bâtiment et étage
 * quand ils existent (A10). La séance en cours porte un trait d'accent au début de la carte, avec
 * le mot « en cours » (A5) : la carte du moment la montre déjà en grand. Un point de la couleur du
 * cours avant son nom (A21).
 */

const MOT_STATUT = { reporte: 'reporte', annule: 'annule', a_reprogrammer: 'aReprogrammer' };
const ICONE_STATUT = { reporte: CalendarClock, annule: CalendarX, a_reprogrammer: CalendarSync };

// Une séance annulée, ou sans nouvelle date, n'a pas de moment : elle n'a pas lieu à cette heure
const SANS_MOMENT = new Set(['annule', 'a_reprogrammer']);

/** Mots d'une séance : { statut } pour un changement, { temps } pour « terminé » ou « en cours » */
export const motsSeance = (s, maintenant) => {
  const statut = MOT_STATUT[s.status] ?? null;
  if (SANS_MOMENT.has(s.status)) return { statut, temps: null };
  if (s.end && s.end <= maintenant) return { statut, temps: 'termine' };
  if (s.start && s.start <= maintenant && s.end > maintenant) return { statut, temps: 'enCours' };
  return { statut, temps: null };
};

export default function CarteSeance({ seance: s, maintenant, onPress }) {
  const { t } = useTranslation();
  const { textes, palette } = useStyleA();
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  const taille = useTailleIcone(TAILLES.petit);
  const { statut, temps } = motsSeance(s, maintenant);
  const IconeStatut = ICONE_STATUT[s.status];
  const eteinte = temps === 'termine' || s.status === 'annule';
  const couleurTexte = eteinte ? palette.texteAttenue : palette.texte;

  const details = [lieuSeance(t, s), s.courseType, casseNormale(s.teacher)].filter(Boolean).join(' · ');
  const longueur = texteDuree(t, duree(s));
  const motStatut = statut ? t(`a.seance.${statut}`) : null;
  const motTemps = temps ? t(`a.seance.${temps}`) : null;
  const avant = s.status === 'reporte' && s.previousLabel ? t('a.seance.avant', { date: s.previousLabel }) : null;
  const lecture = [`${s.startLabel}–${s.endLabel}`, longueur, s.course, details, motStatut, avant, motTemps].filter(Boolean).join(', ');

  return (
    <Carte onPress={onPress} accessibilityLabel={lecture} style={temps === 'enCours' && [styles.enCours, { borderStartColor: palette.accent }]}>
      <View style={[styles.ligne, fontScale >= 1.5 && styles.empile]}>
        <View style={styles.heures}>
          <Text style={[textes.titreCarte, styles.chiffres, { color: couleurTexte }]}>{s.startLabel}</Text>
          <Text style={[textes.petit, styles.chiffres]}>{s.endLabel}</Text>
          {longueur ? <Text style={textes.petit}>{longueur}</Text> : null}
        </View>
        <View style={styles.corps}>
          <View style={styles.nom}>
            {s.courseCode ? <PointCours code={s.courseCode} /> : null}
            <Text style={[textes.titreCarte, styles.texteNom, { color: couleurTexte }, s.status === 'annule' && styles.barre]}>{s.course}</Text>
          </View>
          {details ? <Text style={textes.petit}>{details}</Text> : null}
          {motStatut || avant ? (
            <View style={styles.statut}>
              {IconeStatut ? <IconeStatut size={taille} color={couleurStatut(theme, s.status)} /> : null}
              <Text style={[textes.petitFort, styles.motStatut, { color: couleurStatut(theme, s.status) }]}>{[motStatut, avant].filter(Boolean).join(' · ')}</Text>
            </View>
          ) : null}
          {motTemps ? <Text style={textes.petitFort}>{motTemps}</Text> : null}
        </View>
      </View>
    </Carte>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', gap: ESPACE.m },
  empile: { flexDirection: 'column', gap: ESPACE.xs },
  heures: { minWidth: 56 },
  chiffres: { fontVariant: ['tabular-nums'] },
  corps: { flex: 1, gap: ESPACE.xs },
  barre: { textDecorationLine: 'line-through' },
  // Point de couleur du cours (A21) au début du nom
  nom: { flexDirection: 'row', alignItems: 'flex-start', gap: ESPACE.s },
  texteNom: { flexShrink: 1 },
  // Trait d'accent au début de la carte, propriété logique (RI-41) : à droite en arabe
  enCours: { borderStartWidth: 4 },
  statut: { flexDirection: 'row', alignItems: 'center', gap: ESPACE.xs },
  motStatut: { flexShrink: 1 },
});
