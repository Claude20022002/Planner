// Rôle : feuille Applications (avenant 5, § 3.2), posée sur l'onglet courant comme celle d'Outlook : Études puis Ressources, en tuiles de trois par ligne.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import BookOpen from 'lucide-react-native/icons/book-open';
import Briefcase from 'lucide-react-native/icons/briefcase';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import FileBadge from 'lucide-react-native/icons/file-badge';
import Library from 'lucide-react-native/icons/library';
import Lightbulb from 'lucide-react-native/icons/lightbulb';
import UserX from 'lucide-react-native/icons/user-x';
import { sonderAbsences } from '../etudes/justificatifsC';
import { fondTeinte, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { annoncer } from '../ui/annoncer';
import Feuille from '../verre/Feuille';
import { applicationsOuvertes, fermerApplications, suivreApplications } from './applications';
import DecorFond from './DecorFond';
import Nuages from './Nuages';
import { RUBRIQUES_RESSOURCES, rubriquesEtudesVisibles } from './rubriques';

const ICONES = { cours: BookOpen, absences: UserX, examens: ClipboardCheck, calendrier: CalendarDays, documents: FileBadge, stage: Briefcase, idees: Lightbulb, bibliotheque: Library };

/** Tuile : une icône dans un carré arrondi, le nom court dessous ; lue avec le titre complet et l'aide */
function Tuile({ cle, onPress }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { couleurs } = theme;
  return (
    <View style={{ width: '33.333%' }} className="p-1">
      <Appui
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${t(`app.rubriques.${cle}.titre`)}. ${t(`app.rubriques.${cle}.aide`)}`}
        className="min-h-12 items-center gap-2 rounded-petit px-1 py-3"
      >
        <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: fondTeinte(theme, couleurs.accent) }} className="items-center justify-center">
          <Icone de={ICONES[cle]} taille={28} couleur={couleurs.accent} />
        </View>
        <Text className="text-center font-moyen text-sm text-lettre" numberOfLines={2}>{t(`app.applications.noms.${cle}`)}</Text>
      </Appui>
    </View>
  );
}

function Groupe({ titre, rubriques, ouvrir }) {
  return (
    <View className="mt-2 px-3">
      <Text className="px-1 pb-1 pt-2 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{titre}</Text>
      <View className="flex-row flex-wrap">
        {rubriques.map((r) => <Tuile key={r.cle} cle={r.cle} onPress={() => ouvrir(r.chemin)} />)}
      </View>
    </View>
  );
}

/**
 * Ouverte par l'onglet Applications ou par un retour sans pile (navigation/applications.js). Toucher une
 * tuile ferme la feuille et pousse l'écran : son retour ramène à l'onglet d'où l'on vient. Fermée par la
 * croix, le glissé vers le bas, le fond ou le retour d'Android (verre/Feuille.jsx).
 */
export default function FeuilleApplications() {
  const router = useRouter();
  const { t } = useTranslation();
  const ouverte = useSyncExternalStore(suivreApplications, applicationsOuvertes);
  const [absencesVisibles, setAbsencesVisibles] = useState(true);
  const titre = t('app.applications.titre');

  useEffect(() => {
    if (!ouverte) return undefined;
    // Le lecteur d'écran dit ce qui vient de s'ouvrir ; la fenêtre de la feuille prend son focus
    annoncer(titre);
    let vivant = true;
    sonderAbsences().then((ouvertes) => { if (vivant) setAbsencesVisibles(ouvertes); }).catch(() => {});
    return () => { vivant = false; };
  }, [ouverte, titre]);

  // L'écran d'abord, puis la feuille se ferme : fermée d'abord, la fenêtre de la feuille avalait la navigation (13 déc.)
  const ouvrir = (chemin) => {
    router.push(chemin);
    fermerApplications();
  };

  return (
    <Feuille visible={ouverte} fermer={fermerApplications} titre={titre} croix style={{ maxHeight: '90%' }}>
      {/* Les nuages derrière les tuiles, les feuilles après elles, comme sur le site (chef, 13 déc.) */}
      <View style={{ flexShrink: 1 }}>
      <Nuages />
      <ScrollView contentContainerStyle={{ paddingBottom: 8 }}>
        <Groupe titre={t('app.applications.groupes.etudes')} rubriques={rubriquesEtudesVisibles(absencesVisibles)} ouvrir={ouvrir} />
        <Groupe titre={t('app.applications.groupes.ressources')} rubriques={RUBRIQUES_RESSOURCES} ouvrir={ouvrir} />
        <DecorFond />
      </ScrollView>
      </View>
    </Feuille>
  );
}
