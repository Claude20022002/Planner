import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { relativeTo } from '../../../shared/session.js';
import FlapTiles from './FlapTiles';
import { CIBLE_TACTILE, creerStyles, espace, lineColor } from '../theme';
import Pastille from '../ui/Pastille';

/**
 * La séance en vedette (en cours ou prochaine) : l'heure sur les volets, la salle en très grand
 * comme un numéro de quai, puis quand, où, avec qui, et les supports du cours s'il y en a.
 * Étude du style (§ 5.3) : en fiche comme sur le site, barre de la couleur de la filière (comme les lignes) et pastille d'état.
 */
export default function Spotlight({ seance: s, phase, maintenant, supports, onSupports }) {
  const { t, i18n } = useTranslation();
  const styles = useStyles();
  const enCours = phase === 'live';
  const quand = enCours ? t('board.startedAgo') : t('board.startsIn', { duration: relativeTo(s.start, i18n.language, maintenant) });
  // Une séance reportée ou annulée montre son statut ; sinon « en cours » ou « prochaine »
  const signal = ['reporte', 'annule'].includes(s.status) ? s.status : enCours ? 'live' : 'next';

  return (
    <View style={styles.cadre}>
      <View style={[styles.barreCours, { backgroundColor: lineColor(s.lineKey) }]} />
      <View style={styles.entete}>
        <Pastille statut={signal} libelle={t(`status.${signal}`)} />
        <Text style={styles.quand}>{quand}</Text>
      </View>
      <FlapTiles valeur={s.startLabel} taille={44} accessibilityLabel={`${t('board.time')} ${s.startLabel}`} />
      <Text style={styles.cours} numberOfLines={2} maxFontSizeMultiplier={1.4}>
        {s.course}
        {s.courseType ? `  ${s.courseType}` : ''}
      </Text>
      <Text style={styles.salle} maxFontSizeMultiplier={1.4} accessibilityLabel={s.distanciel ? t('app.distanciel') : `${t('board.room')} ${s.room}`}>
        {s.distanciel ? t('app.distanciel').toUpperCase() : s.room || '-'}
      </Text>
      <Text style={styles.details} maxFontSizeMultiplier={1.4}>
        {[s.building, s.floor !== null && s.floor !== undefined ? t('board.floor', { floor: s.floor }) : null, `${s.startLabel}–${s.endLabel}`, s.teacher].filter(Boolean).join('  ·  ')}
      </Text>
      {s.previousLabel ? <Text style={styles.avant}>{t('board.previously', { value: s.previousLabel })}</Text> : null}
      {supports?.documents ? (
        <Pressable onPress={onSupports} style={styles.supports} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.supportsTexte}>{t('board.supports', { count: supports.documents })}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = creerStyles((t) => ({
  cadre: {
    margin: t.espaces.base,
    padding: t.espaces.base,
    paddingLeft: t.espaces.base + 6,
    backgroundColor: t.couleurs.cellule,
    borderRadius: t.rayons.lg,
    gap: t.espaces.moyen,
    overflow: 'hidden',
    // Ombre de la charte en clair, filet en sombre
    ...t.ombre,
  },
  barreCours: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
  entete: { flexDirection: 'row', alignItems: 'center', gap: t.espaces.petit },
  quand: { marginLeft: 'auto', color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit },
  cours: { color: t.couleurs.lettre, fontFamily: t.polices.panneau, fontSize: t.texte.titre, lineHeight: 28, textTransform: t.capitalesVolet, letterSpacing: espace(t, 0.4) },
  salle: { color: t.couleurs.lettre, fontFamily: t.polices.panneauGras, fontSize: 44, lineHeight: 50, letterSpacing: espace(t, 1), textTransform: t.capitalesVolet, fontVariant: ['tabular-nums'] },
  details: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, lineHeight: 20 },
  avant: { color: t.couleurs.lettreAttenuee, fontFamily: t.polices.texte, fontSize: t.texte.petit, textDecorationLine: 'line-through' },
  supports: { minHeight: CIBLE_TACTILE, justifyContent: 'center' },
  supportsTexte: { color: t.couleurs.accent, fontFamily: t.polices.texteGras, fontSize: t.texte.texte, textDecorationLine: 'none' },
}));
