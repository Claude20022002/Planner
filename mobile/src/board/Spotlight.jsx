// Rôle : la séance en vedette de l'accueil (en cours ou prochaine), élément principal d'Aujourd'hui : carte claire au fond de feuilles (chef, 13 déc.), quand, cours, salle en grand, lieu, enseignant, supports.
import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import MapPin from 'lucide-react-native/icons/map-pin';
import UserRound from 'lucide-react-native/icons/user-round';
import { relativeTo } from '../../../shared/session.js';
import { couleurStatut, fondStatut, fondTeinte, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import FeuillesCarte from './FeuillesCarte';
import { interligneSalle, tailleSalle } from './tailleSalle';
import { deA } from '../quand';

/**
 * Disposition des textes gardée telle que le chef l'a sur son téléphone (13 déc.) ; l'illustration des
 * feuilles en fond de carte, sans nuages, remplace la carte à la couleur de l'école du lot 13c.
 * La salle se lit d'un coup d'œil, comme un numéro de quai. Reportée ou annulée, la pastille prend la
 * couleur de son statut ; sinon, la couleur d'action. Rien ne bouge : l'heure est déjà dite en texte.
 */
export default function Spotlight({ seance: s, phase, maintenant, supports, onSupports, onPress }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { couleurs } = theme;
  const { fontScale } = useWindowDimensions();
  const [largeurSalle, setLargeurSalle] = useState(0);
  const enCours = phase === 'live';
  // En cours, la pastille le dit déjà : pas de second « En cours » à droite (essai du 9 déc.)
  const quand = enCours ? null : t('board.startsIn', { duration: relativeTo(s.start, i18n.language, maintenant) });
  const changee = s.status === 'reporte' || s.status === 'annule';
  const couleur = changee ? couleurStatut(theme, s.status) : couleurs.accent;
  const fond = changee ? fondStatut(theme, s.status) : fondTeinte(theme, couleurs.accent);
  const lieu = [s.building, s.floor !== null && s.floor !== undefined ? t('board.floor', { floor: s.floor }) : null].filter(Boolean).join(', ');
  const salle = s.distanciel ? t('app.distanciel') : s.room || t('app.salleAVenir');
  const taille = tailleSalle(salle, largeurSalle, fontScale);
  const nomSalle = s.room && !s.distanciel ? `${t('board.room')} ${s.room}` : salle;
  const horaires = deA(s.startLabel, s.endLabel, i18n.language);
  return (
    <Appui
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${t(`status.${enCours ? 'live' : 'next'}`)}${quand ? `, ${quand}` : ''}. ${s.course}${s.courseType ? `, ${s.courseType}` : ''}, ${horaires}, ${nomSalle}`}
      className="mx-4 mt-2 gap-3 overflow-hidden rounded-carte bg-cellule p-4"
    >
      <FeuillesCarte />
      <View className="flex-row items-center gap-3">
        <View className="rounded-pilule px-3 py-1" style={{ backgroundColor: fond }}>
          <Text className="font-demi text-xs" style={{ color: couleur }} maxFontSizeMultiplier={1.3}>{t(`status.${enCours ? 'live' : 'next'}`)}</Text>
        </View>
        {quand ? (
          <View className="flex-1 items-end">
            <Text className="font-texte text-sm text-lettre-attenuee" maxFontSizeMultiplier={1.3}>{quand}</Text>
          </View>
        ) : null}
      </View>
      <View className="gap-1">
        <Text className="font-gras text-lg text-lettre" numberOfLines={3} maxFontSizeMultiplier={1.4}>{s.course}</Text>
        {s.courseType ? <Text className="font-texte text-base text-lettre-attenuee">{s.courseType}</Text> : null}
        <Text className="mt-1 font-demi text-base text-lettre" style={{ fontVariant: ['tabular-nums'] }}>{deA(s.startLabel, s.endLabel, i18n.language, { majuscule: true })}</Text>
      </View>
      <View onLayout={(e) => setLargeurSalle(e.nativeEvent.layout.width)}>
        {s.distanciel || !s.room ? null : <Text className="font-texte text-xs text-lettre-attenuee">{t('board.room')}</Text>}
        {s.distanciel || !s.room ? (
          <Text className="font-gras text-2xl text-lettre" style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.3} accessibilityLabel={nomSalle}>{salle}</Text>
        ) : (
          // Réduite pour que le mot le plus long tienne dans la carte, jamais sous 28 px (lot 12, chef, 13 déc.)
          <Text className="font-gras text-lettre" style={{ fontVariant: ['tabular-nums'], fontSize: taille, lineHeight: interligneSalle(taille) }} allowFontScaling={false} accessibilityLabel={nomSalle}>
            {salle}
          </Text>
        )}
      </View>
      {lieu ? <Ligne icone={MapPin} texte={lieu} couleur={couleurs.lettreAttenuee} /> : null}
      {s.teacher ? <Ligne icone={UserRound} texte={s.teacher} couleur={couleurs.lettreAttenuee} /> : null}
      {s.previousLabel ? <Text className="font-texte text-sm text-lettre-attenuee line-through">{t('board.previously', { value: s.previousLabel })}</Text> : null}
      {supports?.documents ? (
        <Appui onPress={onSupports} accessibilityRole="button" exterieur="self-start" className="min-h-[48px] flex-row items-center gap-2">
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
