// Rôle : détail d'un jour (événements, examens, séances), sous le calendrier de la vue Mois du Planning ; cartes du nouveau style (avenant 2, § 10).
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Briefcase from 'lucide-react-native/icons/briefcase';
import CalendarHeart from 'lucide-react-native/icons/calendar-heart';
import Flag from 'lucide-react-native/icons/flag';
import Moon from 'lucide-react-native/icons/moon';
import School from 'lucide-react-native/icons/school';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import { routeEvenement } from '../evenement/ouvrir';
import { useTheme } from '../theme';
import Apparition from '../ui/Apparition';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import CarteSeance from './CarteSeance';
import { evenementsDuJour, examensDuJour, seancesDuJour } from './jour';

export const ICONE_EVENEMENT = { vacances: TreePalm, ferie: Flag, examen: School, ramadan: Moon, stage: Briefcase, autre: CalendarHeart };
const heureCourte = (h) => (typeof h === 'string' ? h.slice(0, 5) : '');

/** `titre` : faux si la date est déjà affichée au-dessus ; `cascade` : la clé de l'écran, pour l'apparition des cartes */
export default function DetailJour({ jour, seances, evenements = [], examens = [], onSeance, titre = true, cascade = null }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const langue = i18n.language === 'en' ? 'en-GB' : 'fr-FR';
  const evts = evenementsDuJour(evenements, jour);
  const exams = examensDuJour(examens, jour);
  const duJour = seancesDuJour(seances, jour);
  const apparait = (rang, contenu) => (cascade ? <Apparition key={`a${rang}`} cle={cascade} rang={rang}>{contenu}</Apparition> : contenu);
  return (
    <View>
      {titre ? (
        <Text className="px-4 pb-2 pt-5 font-demi text-sm capitalize text-lettre-attenuee" accessibilityRole="header">
          {new Date(`${jour}T12:00:00`).toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      ) : null}
      {evts.map((e, i) => {
        const route = routeEvenement(e.id);
        const contenu = (
          <>
            <Icone de={ICONE_EVENEMENT[e.type] ?? CalendarHeart} taille={20} couleur={couleurs.accent} />
            <View className="flex-1">
              <Text className="font-demi text-base text-lettre">{e.titre}</Text>
              <Detail texte={[t(`app.mois.types.${e.type}`, { defaultValue: '' }), e.heure_debut ? `${heureCourte(e.heure_debut)}–${heureCourte(e.heure_fin)}` : null, e.date_confirmee === false ? t('app.mois.aConfirmer') : null]} />
            </View>
          </>
        );
        const carte = route
          ? (
            <Appui key={`e${e.id}`} onPress={() => router.push(route)} accessibilityRole="button" accessibilityLabel={e.titre} exterieur="mx-4 mb-2" className="flex-row items-center gap-3 rounded-petit bg-accent/10 p-3">
              {contenu}
            </Appui>
          )
          : <View key={`e${e.id ?? i}`} className="mx-4 mb-2 flex-row items-center gap-3 rounded-petit bg-accent/10 p-3">{contenu}</View>;
        return apparait(i, carte);
      })}
      {exams.map((x, i) => apparait(evts.length + i, (
        <View key={`x${x.id}`} className="mx-4 mb-2 flex-row items-center gap-3 rounded-petit border border-lettre bg-cellule p-3">
          <Icone de={School} taille={20} />
          <View className="flex-1">
            <Text className="font-demi text-base text-lettre">{x.titre}</Text>
            <Detail texte={[`${heureCourte(x.heure_debut)}–${heureCourte(x.heure_fin)}`, (x.salles ?? []).join(', ')]} />
          </View>
        </View>
      )))}
      {duJour.map((s, i) => apparait(evts.length + exams.length + i, <CarteSeance key={s.id} seance={s} onPress={() => onSeance(s)} />))}
      {!duJour.length && !exams.length && !evts.length ? <Text className="px-4 py-3 font-texte text-base text-lettre-attenuee">{t('app.semaine.rienCeJour')}</Text> : null}
    </View>
  );
}

/** Détails d'une carte : une virgule entre eux, jamais un point médian */
function Detail({ texte }) {
  const ligne = texte.filter(Boolean).join(', ');
  return ligne ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee">{ligne}</Text> : null;
}
