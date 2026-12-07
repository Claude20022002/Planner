import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { estChangee } from '../../../shared/session.js';
import { creerStyles, lineColor } from '../theme';
import Pastille from '../ui/Pastille';

/**
 * Séance en carte d'agenda : barre de la couleur du cours à gauche, heures de début et de fin,
 * cours et type (sur deux lignes si besoin), salle et campus, puis enseignant en dessous pour ne pas
 * rogner le titre ; le statut n'apparaît à droite que s'il sort de l'ordinaire.
 * Étude du style (§ 5.3) : carte arrondie détachée du sol, statut en pastille.
 */
export default function CarteSeance({ seance: s, onPress }) {
  const { t } = useTranslation();
  const styles = useStyles();
  const annule = s.status === 'annule';
  const special = estChangee(s.status);
  const lieu = s.distanciel ? [t('app.distanciel'), s.mention].filter(Boolean).join(' · ') : [s.room, s.building].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.carte, pressed && styles.presse]}
      accessibilityRole="button"
      accessibilityLabel={`${s.startLabel}–${s.endLabel}, ${s.course}${s.courseType ? ` ${s.courseType}` : ''}, ${lieu}${s.teacher ? `, ${s.teacher}` : ''}${special ? `, ${t(`status.${s.status}`)}` : ''}`}
    >
      <View style={[styles.barre, { backgroundColor: lineColor(s.courseCode) }, annule && styles.attenue]} />
      <View style={styles.heures}>
        <Text style={[styles.debut, annule && styles.barreTexte]}>{s.startLabel}</Text>
        <Text style={styles.fin}>{s.endLabel}</Text>
      </View>
      <View style={styles.centre}>
        <Text style={[styles.cours, annule && styles.barreTexte]} numberOfLines={2}>
          {s.course}
          {s.courseType ? <Text style={styles.type}>  {s.courseType}</Text> : null}
        </Text>
        <Text style={styles.lieu} numberOfLines={1}>{lieu}</Text>
        {s.teacher ? <Text style={styles.enseignant} numberOfLines={1}>{s.teacher}</Text> : null}
      </View>
      {special ? (
        <View style={styles.droite}>
          <Pastille statut={s.status} libelle={t(`status.${s.status}`)} />
        </View>
      ) : null}
    </Pressable>
  );
}

const useStyles = creerStyles((t) => ({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.espaces.moyen,
    minHeight: 64,
    marginHorizontal: t.espaces.base,
    marginBottom: t.espaces.petit,
    paddingRight: t.espaces.moyen,
    backgroundColor: t.couleurs.cellule,
    borderRadius: t.rayons.md,
    overflow: 'hidden',
    ...t.ombre,
  },
  presse: { opacity: 0.7 },
  barre: { alignSelf: 'stretch', width: 6 },
  attenue: { opacity: 0.35 },
  heures: { width: 52, paddingVertical: t.espaces.moyen },
  debut: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: t.texte.texte, fontVariant: ['tabular-nums'] },
  fin: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, fontVariant: ['tabular-nums'], marginTop: 2 },
  centre: { flex: 1, paddingVertical: t.espaces.moyen },
  cours: { color: t.couleurs.lettre, fontFamily: t.polices.texteGras, fontSize: t.texte.texte },
  type: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit },
  lieu: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, marginTop: 2 },
  droite: { alignItems: 'flex-end' },
  enseignant: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.legende, marginTop: 2 },
  barreTexte: { textDecorationLine: 'line-through', color: t.couleurs.lettreAttenuee },
}));
