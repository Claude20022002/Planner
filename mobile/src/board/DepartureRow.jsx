import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { estChangee } from '../../../shared/session.js';
import { couleurStatut, creerStyles, espace, lineColor, useTheme } from '../theme';
import Pastille from '../ui/Pastille';

/** Statuts affichés : une séance montrée a lieu ; seuls l'en-cours, le report et l'annulation se signalent */
export const STATUTS_SIGNALES = new Set(['live', 'reporte', 'a_reprogrammer', 'annule']);

/**
 * Une ligne du panneau : heure, carré de la filière, cours (type CM/TD/TP), salle et campus, et
 * le statut s'il sort de l'ordinaire. Lue d'une traite par TalkBack (« 11 h, Analyse numérique,
 * salle G-LAB003, reportée »). Toucher la ligne ouvre le détail de la séance.
 * Étude du style (§ 5.3) : un trait de couleur à la place du carré, le statut en pastille.
 */
export default function DepartureRow({ seance: s, enVedette = false, onPress }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
  const statut = enVedette && !estChangee(s.status) ? 'live' : s.status;
  const libelleStatut = t(`status.${statut}`);
  const couleur = statut === 'live' ? theme.couleurs.enCours : couleurStatut(theme, s.status);
  const annule = s.status === 'annule';
  const signale = STATUTS_SIGNALES.has(statut);
  const lieu = s.distanciel ? [t('app.distanciel'), s.mention].filter(Boolean).join(' · ') : [s.room, s.building].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.ligne, estChangee(s.status) && { borderLeftWidth: 3, borderLeftColor: couleur, paddingLeft: 13 }, pressed && styles.presse]}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${s.startLabel}, ${s.course}${s.courseType ? ` ${s.courseType}` : ''}, ${s.distanciel ? t('app.aDistance') : `${t('board.room')} ${s.room || '?'}`}${signale ? `, ${libelleStatut}` : ''}`}
    >
      <Text style={[styles.heure, ['reporte', 'a_reprogrammer'].includes(s.status) && { color: couleur }, annule && styles.barre]} maxFontSizeMultiplier={1.4}>
        {s.startLabel}
      </Text>
      <View style={[styles.carre, { backgroundColor: lineColor(s.lineKey) }]} />
      <View style={styles.centre}>
        <Text style={[styles.cours, annule && styles.barre]} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {s.course}
          {s.courseType ? <Text style={styles.type}>  {s.courseType}</Text> : null}
        </Text>
        <Text style={styles.lieu} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {lieu}
          {s.previousLabel ? `  ·  ${t('board.previously', { value: s.previousLabel })}` : ''}
        </Text>
      </View>
      {signale ? <Pastille statut={statut} libelle={libelleStatut} style={styles.statut} /> : null}
    </Pressable>
  );
}

const useStyles = creerStyles((t) => ({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: t.espaces.base,
    paddingVertical: t.espaces.petit,
    borderBottomWidth: 1,
    borderBottomColor: t.couleurs.filet,
    gap: t.espaces.moyen,
  },
  heure: { width: 52, color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: t.texte.intertitre, fontVariant: ['tabular-nums'] },
  carre: { width: 4, alignSelf: 'stretch', marginVertical: t.espaces.mini, borderRadius: 2 },
  centre: { flex: 1 },
  cours: { color: t.couleurs.lettre, fontFamily: t.polices.panneau, fontSize: t.texte.texte, textTransform: t.capitalesVolet, letterSpacing: espace(t, 0.4) },
  type: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.panneauMoyen, fontSize: t.texte.petit },
  lieu: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, marginTop: 2 },
  statut: { alignSelf: 'center' },
  barre: { textDecorationLine: 'line-through', color: t.couleurs.lettreAttenuee },
  presse: { opacity: 0.7 },
}));
