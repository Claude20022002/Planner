// Rôle : la séance en vedette de l'accueil (en cours ou prochaine), en carte du nouveau style : quand, cours, salle en grand, lieu, enseignant, supports (avenant 2, § 10).
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import MapPin from 'lucide-react-native/icons/map-pin';
import UserRound from 'lucide-react-native/icons/user-round';
import { relativeTo } from '../../../shared/session.js';
import { couleurStatut, lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/**
 * La salle se lit d'un coup d'œil, comme un numéro de quai. Reportée ou annulée, la pastille prend la
 * couleur de son statut ; sinon, la couleur d'action. Rien ne bouge : l'heure est déjà dite en texte.
 */
export default function Spotlight({ seance: s, phase, maintenant, supports, onSupports, onPress }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { couleurs } = theme;
  const enCours = phase === 'live';
  // En cours, la pastille le dit déjà : pas de second « En cours » à droite (essai du 9 déc.)
  const quand = enCours ? null : t('board.startsIn', { duration: relativeTo(s.start, i18n.language, maintenant) });
  const changee = s.status === 'reporte' || s.status === 'annule';
  const couleur = changee ? couleurStatut(theme, s.status) : couleurs.accent;
  const lieu = [s.building, s.floor !== null && s.floor !== undefined ? t('board.floor', { floor: s.floor }) : null].filter(Boolean).join(', ');
  const salle = s.distanciel ? t('app.distanciel') : s.room || '–';
  return (
    <Appui
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${t(`status.${enCours ? 'live' : 'next'}`)}${quand ? `, ${quand}` : ''}. ${s.course}${s.courseType ? `, ${s.courseType}` : ''}, ${s.startLabel}–${s.endLabel}, ${s.distanciel ? t('app.distanciel') : `${t('board.room')} ${s.room || '?'}`}`}
      className="mx-4 mt-2 gap-3 rounded-carte bg-cellule p-5"
    >
      <View className="flex-row items-center gap-3">
        <View className="rounded-pilule px-3 py-1" style={{ backgroundColor: `${couleur}22` }}>
          <Text className="font-demi text-xs" style={{ color: couleur }} maxFontSizeMultiplier={1.3}>{t(`status.${enCours ? 'live' : 'next'}`)}</Text>
        </View>
        {quand ? <Text className="flex-1 text-right font-texte text-sm text-lettre-attenuee" maxFontSizeMultiplier={1.3}>{quand}</Text> : null}
      </View>
      <View className="flex-row gap-3">
        <View className="w-1 self-stretch rounded-pilule" style={{ backgroundColor: lineColor(s.courseCode) }} />
        <View className="flex-1 gap-0.5">
          <Text className="font-gras text-xl text-lettre" numberOfLines={3} maxFontSizeMultiplier={1.4}>{s.course}</Text>
          {s.courseType ? <Text className="font-texte text-base text-lettre-attenuee">{s.courseType}</Text> : null}
          <Text className="mt-1 font-demi text-base text-lettre" style={{ fontVariant: ['tabular-nums'] }}>{`${s.startLabel}–${s.endLabel}`}</Text>
        </View>
      </View>
      <View>
        {s.distanciel ? null : <Text className="font-texte text-xs text-lettre-attenuee">{t('board.room')}</Text>}
        <Text className={s.distanciel ? 'font-gras text-2xl text-lettre' : 'font-gras text-5xl text-lettre'} style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3} accessibilityLabel={s.distanciel ? t('app.distanciel') : `${t('board.room')} ${s.room}`}>
          {salle}
        </Text>
      </View>
      {lieu ? <Ligne icone={MapPin} texte={lieu} couleur={couleurs.lettreAttenuee} /> : null}
      {s.teacher ? <Ligne icone={UserRound} texte={s.teacher} couleur={couleurs.lettreAttenuee} /> : null}
      {s.previousLabel ? <Text className="font-texte text-sm text-lettre-attenuee line-through">{t('board.previously', { value: s.previousLabel })}</Text> : null}
      {supports?.documents ? (
        <Appui onPress={onSupports} accessibilityRole="button" className="min-h-[48px] flex-row items-center gap-2 self-start">
          <Icone de={BookOpen} taille={18} couleur={couleurs.accent} />
          <Text className="font-demi text-base text-accent">{t('board.supports', { count: supports.documents })}</Text>
        </Appui>
      ) : null}
    </Appui>
  );
}

function Ligne({ icone, texte, couleur }) {
  return (
    <View className="flex-row items-center gap-2">
      <Icone de={icone} taille={16} couleur={couleur} />
      <Text className="flex-1 font-texte text-sm text-lettre-attenuee" maxFontSizeMultiplier={1.4}>{texte}</Text>
    </View>
  );
}
