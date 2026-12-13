// Rôle : la séance en vedette de l'accueil (en cours ou prochaine), l'élément principal d'Aujourd'hui (avenant 5, § 3.3) : carte à la couleur de l'école, heure et salle en grand, lieu, enseignant, supports.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import MapPin from 'lucide-react-native/icons/map-pin';
import UserRound from 'lucide-react-native/icons/user-round';
import { relativeTo } from '../../../shared/session.js';
import { couleurStatut, fondStatut, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { deA } from '../quand';

/**
 * Vue en premier (chef, 13 déc. : « que l'on remarque du premier coup d'œil les éléments centraux ») :
 * la carte prend la couleur d'accent de l'école, tout son texte la couleur écrite sur l'accent (contraste
 * calculé par theme.js). L'heure et la salle se lisent d'un coup d'œil, comme un numéro de quai. Reportée
 * ou annulée, la pastille garde le fond et la couleur de son statut ; sinon, elle est à l'inverse de la carte.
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
  const fond = changee ? fondStatut(theme, s.status) : couleurs.surAccent;
  const lieu = [s.building, s.floor !== null && s.floor !== undefined ? t('board.floor', { floor: s.floor }) : null].filter(Boolean).join(', ');
  const salle = s.distanciel ? t('app.distanciel') : s.room || t('app.salleAVenir');
  const nomSalle = s.room && !s.distanciel ? `${t('board.room')} ${s.room}` : salle;
  const horaires = deA(s.startLabel, s.endLabel, i18n.language);
  return (
    <Appui
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${t(`status.${enCours ? 'live' : 'next'}`)}${quand ? `, ${quand}` : ''}. ${s.course}${s.courseType ? `, ${s.courseType}` : ''}, ${horaires}, ${nomSalle}`}
      className="mx-4 mt-2 gap-3 rounded-carte bg-accent p-5"
    >
      <View className="flex-row items-center gap-3">
        <View className="rounded-pilule px-3 py-1" style={{ backgroundColor: fond }}>
          <Text className="font-demi text-xs" style={{ color: couleur }} maxFontSizeMultiplier={1.3}>{t(`status.${enCours ? 'live' : 'next'}`)}</Text>
        </View>
        {quand ? (
          <View className="flex-1 items-end">
            <Text className="font-texte text-sm text-sur-accent" maxFontSizeMultiplier={1.3}>{quand}</Text>
          </View>
        ) : null}
      </View>
      <View className="gap-0.5">
        <Text className="font-gras text-xl text-sur-accent" numberOfLines={3} maxFontSizeMultiplier={1.4}>{s.course}</Text>
        {s.courseType ? <Text className="font-texte text-base text-sur-accent">{s.courseType}</Text> : null}
        <Text className="mt-2 font-gras text-2xl text-sur-accent" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3}>{deA(s.startLabel, s.endLabel, i18n.language, { majuscule: true })}</Text>
      </View>
      <View>
        {s.distanciel || !s.room ? null : <Text className="font-texte text-xs text-sur-accent">{t('board.room')}</Text>}
        <Text className={s.distanciel || !s.room ? 'font-gras text-2xl text-sur-accent' : 'font-gras text-5xl text-sur-accent'} style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3} accessibilityLabel={nomSalle}>
          {salle}
        </Text>
      </View>
      {lieu ? <Ligne icone={MapPin} texte={lieu} couleur={couleurs.surAccent} /> : null}
      {s.teacher ? <Ligne icone={UserRound} texte={s.teacher} couleur={couleurs.surAccent} /> : null}
      {s.previousLabel ? <Text className="font-texte text-sm text-sur-accent line-through">{t('board.previously', { value: s.previousLabel })}</Text> : null}
      {supports?.documents ? (
        <Appui onPress={onSupports} accessibilityRole="button" className="min-h-[48px] flex-row items-center gap-2 self-start">
          <Icone de={BookOpen} taille={18} couleur={couleurs.surAccent} />
          <Text className="font-demi text-base text-sur-accent underline">{t('board.supports', { count: supports.documents })}</Text>
        </Appui>
      ) : null}
    </Appui>
  );
}

function Ligne({ icone, texte, couleur }) {
  return (
    <View className="flex-row items-center gap-2">
      <Icone de={icone} taille={16} couleur={couleur} />
      <Text className="flex-1 font-texte text-sm text-sur-accent" maxFontSizeMultiplier={1.4}>{texte}</Text>
    </View>
  );
}
