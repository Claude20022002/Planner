// Rôle : détail d'un jour (événements, examens, séances), commun à la vue Mois et à la vue Jour du Planning.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { creerStyles, useTheme } from '../theme';
import CarteSeance from './CarteSeance';
import { evenementsDuJour, examensDuJour, seancesDuJour } from './jour';

export const ICONE_EVENEMENT = { vacances: 'beach', ferie: 'flag-variant-outline', examen: 'school-outline', ramadan: 'moon-waning-crescent', stage: 'briefcase-outline', autre: 'calendar-star' };
const heureCourte = (h) => (typeof h === 'string' ? h.slice(0, 5) : '');

/** `titre` : faux pour la vue Jour, dont la date est déjà dans la barre de navigation */
export default function DetailJour({ jour, seances, evenements = [], examens = [], onSeance, titre = true }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  const evts = evenementsDuJour(evenements, jour);
  const exams = examensDuJour(examens, jour);
  const duJour = seancesDuJour(seances, jour);
  return (
    <View>
      {titre ? (
        <Text style={styles.titreJour} accessibilityRole="header">
          {new Date(`${jour}T12:00:00`).toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      ) : null}
      {evts.map((e) => (
        <View key={`e${e.id}`} style={styles.evenement}>
          <MaterialCommunityIcons name={ICONE_EVENEMENT[e.type] ?? 'calendar-star'} size={20} color={theme.couleurs.accent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.evenementTitre}>{e.titre}</Text>
            <Text style={styles.evenementDetail}>
              {[t(`app.mois.types.${e.type}`, { defaultValue: '' }), e.heure_debut ? `${heureCourte(e.heure_debut)}–${heureCourte(e.heure_fin)}` : null, e.date_confirmee === false ? t('app.mois.aConfirmer') : null].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </View>
      ))}
      {exams.map((x) => (
        <View key={`x${x.id}`} style={[styles.evenement, styles.examen]}>
          <MaterialCommunityIcons name="school-outline" size={20} color={theme.couleurs.lettre} />
          <View style={{ flex: 1 }}>
            <Text style={styles.evenementTitre}>{x.titre}</Text>
            <Text style={styles.evenementDetail}>{[`${heureCourte(x.heure_debut)}–${heureCourte(x.heure_fin)}`, (x.salles ?? []).join(', ')].filter(Boolean).join(' · ')}</Text>
          </View>
        </View>
      ))}
      {duJour.map((s) => (
        <CarteSeance key={s.id} seance={s} onPress={() => onSeance(s)} />
      ))}
      {!duJour.length && !exams.length && !evts.length ? <Text style={styles.vide}>{t('app.semaine.rienCeJour')}</Text> : null}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  titreJour: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 8, color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texteGras, fontSize: 14, textTransform: 'capitalize' },
  evenement: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 12, marginBottom: 8, padding: 12, borderRadius: t.rayons.md, backgroundColor: `${t.couleurs.accent}${t.sombre ? '26' : '14'}` },
  examen: { backgroundColor: t.couleurs.cellule, borderWidth: 1, borderColor: t.couleurs.lettre },
  evenementTitre: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: 15 },
  evenementDetail: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 13, marginTop: 2 },
  vide: { paddingHorizontal: 16, paddingVertical: 12, color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: 15 },
}));
