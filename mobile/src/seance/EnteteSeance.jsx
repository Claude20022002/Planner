// Rôle : en-tête du détail d'un cours : couleur du cours, nom, type et code ; une séance reportée a une teinte de fond, sans bande latérale ; grise si elle n'a pas lieu à sa date.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CalendarX from 'lucide-react-native/icons/calendar-x';
import { estChangee } from '../../../shared/session.js';
import { deA } from '../quand';
import { nAPasLieu } from '../semaine/lieu';
import { couleurStatut, fondStatut, fondTeinte, lineColor, useTheme } from '../theme';
import Icone from '../ui/Icone';

// Ce que dit le bandeau d'une séance qui ne se tient pas comme prévu
const TEXTE_STATUT = { reporte: 'app.fiche.reporteeTexte', a_reprogrammer: 'app.fiche.aReprogrammerTexte', annule: 'app.fiche.annuleeTexte' };

export const dateLongue = (iso, langue) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(langue === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export default function EnteteSeance({ seance: s }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const statut = estChangee(s.status) ? s.status : null;
  const grisee = nAPasLieu(s);
  const { lettreAttenuee } = theme.couleurs;
  const couleur = grisee ? lettreAttenuee : couleurStatut(theme, statut);
  const initial = statut === 'reporte' && s.initial ? s.initial : null;
  return (
    <View className="px-4 pt-4 gap-3">
      <View className="flex-row items-start gap-3">
        <View className="w-3 h-3 rounded-commande mt-2" style={{ backgroundColor: lineColor(s.courseCode) }} />
        <View className="flex-1">
          <Text className="text-lettre font-gras text-2xl" accessibilityRole="header">{s.course}</Text>
          {s.courseType || s.courseCode ? <Text className="text-lettre-attenuee font-texte text-sm mt-1">{[s.courseType, s.courseCode].filter(Boolean).join(', ')}</Text> : null}
        </View>
      </View>
      {statut ? (
        <View className="rounded-petit p-3 gap-1" style={{ backgroundColor: grisee ? fondTeinte(theme, lettreAttenuee) : fondStatut(theme, statut) }}>
          <Text className="font-gras text-base" style={{ color: couleur }}>{t(`status.${statut}`)}</Text>
          <Text className="text-lettre font-texte text-sm">{t(TEXTE_STATUT[statut])}</Text>
          {initial ? (
            <View className="flex-row items-center gap-2 mt-1">
              <Icone de={CalendarX} taille={18} couleur={lettreAttenuee} />
              <Text className="flex-1 text-lettre-attenuee font-texte text-sm line-through">
                {[dateLongue(initial.date, i18n.language), deA(initial.startLabel, initial.endLabel, i18n.language)].filter(Boolean).join(', ')}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
