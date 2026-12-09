// Rôle : carte d'une séance du Planning (avenant 2, § 10) : filet de la couleur du cours, cours, lieu et enseignant, heures à droite ; l'état seulement s'il sort de l'ordinaire.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import MapPin from 'lucide-react-native/icons/map-pin';
import UserRound from 'lucide-react-native/icons/user-round';
import { estChangee } from '../../../shared/session.js';
import { maintenantEcole } from '../../../shared/dates.js';
import { couleurStatut, lineColor, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { estEnCours, lieuSeance } from './lieu';

/**
 * La séance en cours est cernée de la couleur d'action et porte une pastille « En cours » ; une
 * séance annulée est barrée et pâlie. Le texte de l'étiquette d'accessibilité dit tout, l'état compris.
 */
export default function CarteSeance({ seance: s, onPress }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { couleurs } = theme;
  const annule = s.status === 'annule';
  const special = estChangee(s.status);
  const enCours = estEnCours(s, maintenantEcole());
  const lieu = lieuSeance(s, t);
  const etat = special ? t(`status.${s.status}`) : enCours ? t('app.semaine.enCours') : null;
  return (
    <Appui
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${s.startLabel}–${s.endLabel}, ${s.course}${s.courseType ? `, ${s.courseType}` : ''}${lieu ? `, ${lieu}` : ''}${s.teacher ? `, ${s.teacher}` : ''}${etat ? `, ${etat}` : ''}`}
      className={enCours ? 'mx-4 mb-2 min-h-[72px] flex-row items-center gap-3 rounded-petit border border-accent bg-cellule p-3' : 'mx-4 mb-2 min-h-[72px] flex-row items-center gap-3 rounded-petit border border-transparent bg-cellule p-3'}
    >
      <View className="w-1 self-stretch rounded-pilule" style={{ backgroundColor: lineColor(s.courseCode), opacity: annule ? 0.35 : 1 }} />
      <View className="flex-1 gap-0.5">
        <Text className={annule ? 'font-demi text-base text-lettre-attenuee line-through' : 'font-demi text-base text-lettre'} numberOfLines={2}>
          {s.course}
        </Text>
        {s.courseType ? <Text className="font-texte text-sm text-lettre-attenuee">{s.courseType}</Text> : null}
        {lieu ? <Ligne icone={MapPin} texte={lieu} couleur={couleurs.lettreAttenuee} /> : null}
        {s.teacher ? <Ligne icone={UserRound} texte={s.teacher} couleur={couleurs.lettreAttenuee} /> : null}
      </View>
      {/* Heures à droite (chef, 9 déc.), l'état éventuel dessous */}
      <View className="items-end self-start gap-1">
        <Text className={annule ? 'font-gras text-base text-lettre-attenuee line-through' : 'font-gras text-base text-lettre'} style={{ fontVariant: ['tabular-nums'] }}>{s.startLabel}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee" style={{ fontVariant: ['tabular-nums'] }}>{s.endLabel}</Text>
        {etat ? (
          <View className={special ? 'mt-1 rounded-pilule px-2 py-0.5' : 'mt-1 rounded-pilule bg-accent px-2 py-0.5'} style={special ? { backgroundColor: `${couleurStatut(theme, s.status)}22` } : null}>
            <Text className={special ? 'font-demi text-xs' : 'font-demi text-xs text-sur-accent'} style={special ? { color: couleurStatut(theme, s.status) } : null} maxFontSizeMultiplier={1.3}>
              {etat}
            </Text>
          </View>
        ) : null}
      </View>
    </Appui>
  );
}

function Ligne({ icone, texte, couleur }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <Icone de={icone} taille={14} couleur={couleur} />
      <Text className="flex-1 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{texte}</Text>
    </View>
  );
}
