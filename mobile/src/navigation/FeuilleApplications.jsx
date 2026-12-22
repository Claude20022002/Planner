// Rôle : feuille Applications (avenant 5, § 3.2), posée sur l'onglet courant comme celle d'Outlook : Études puis Ressources pour l'étudiant, Classes pour l'enseignant (MOB-16, lot 1a), en tuiles de trois par ligne, aux logos des modules (avenant 6, lot 13h).
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LocalSvg } from 'react-native-svg/css';
import LayoutGrid from 'lucide-react-native/icons/layout-grid';
import FolderKanban from 'lucide-react-native/icons/folder-kanban';
import Lightbulb from 'lucide-react-native/icons/lightbulb';
import School from 'lucide-react-native/icons/school';
import { RUBRIQUES_ENSEIGNANT } from '../enseignant/applications';
import { sonderAbsences } from '../etudes/justificatifsC';
import { sonderProjets } from '../projets/api';
import { nonLuesCourantes, suivreNonLues } from '../alertes/compteNonLues';
import { libelleAvecNonLues, moduleDeTuile, nombresParModule } from '../alertes/pastilles';
import { fondTeinte, useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import PastilleNombre from '../ui/PastilleNombre';
import { annoncer } from '../ui/annoncer';
import Feuille from '../verre/Feuille';
import { applicationsOuvertes, fermerApplications, suivreApplications } from './applications';
import DecorFond from './DecorFond';
import Nuages from './Nuages';
import { logoDe } from './logosModules';
import { RUBRIQUES_RESSOURCES, rubriquesEtudesVisibles } from './rubriques';
import { ECHELLE_MIN_TITRE, PLAFOND_TITRE, TAILLE_TITRE_TUILE } from './titresTuiles';

/** Les rubriques sans logo de module (avenant 6, lot 13h) : Idées, Projets (lot 13m), Classes (MOB-16, lot 1a), et le repli d'une rubrique future */
const ICONES = { idees: Lightbulb, projets: FolderKanban, classes: School };
const TAILLE_LOGO = 56;

/** Le logo du module porte sa propre tuile arrondie ; décoratif, le nom de la tuile dit ce qu'elle ouvre */
function Pictogramme({ cle }) {
  const theme = useTheme();
  const { couleurs } = theme;
  const logo = logoDe(cle);
  if (logo) {
    return (
      <View style={{ width: TAILLE_LOGO, height: TAILLE_LOGO }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <LocalSvg asset={logo.ressource} width={TAILLE_LOGO} height={TAILLE_LOGO} />
      </View>
    );
  }
  return (
    <View style={{ width: TAILLE_LOGO, height: TAILLE_LOGO, borderRadius: 16, backgroundColor: fondTeinte(theme, couleurs.accent) }} className="items-center justify-center">
      <Icone de={ICONES[cle] ?? LayoutGrid} taille={28} couleur={couleurs.accent} />
    </View>
  );
}

/** Tuile : le logo du module, le nom court dessous ; lue avec le titre complet, l'aide, puis le nombre entier */
function Tuile({ cle, onPress, nombre }) {
  const { t, i18n } = useTranslation();
  const libelle = `${t(`app.rubriques.${cle}.titre`)}. ${t(`app.rubriques.${cle}.aide`)}`;
  return (
    <View style={{ width: '33.333%' }} className="p-1">
      <Appui
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={libelleAvecNonLues(i18n.language, libelle, nombre)}
        className="min-h-12 items-center gap-2 rounded-petit px-1 py-3"
      >
        <View style={{ width: TAILLE_LOGO, height: TAILLE_LOGO }}>
          <Pictogramme cle={cle} />
          <PastilleNombre nombre={nombre} />
        </View>
        <Text
          className="text-center font-moyen text-lettre"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={ECHELLE_MIN_TITRE}
          maxFontSizeMultiplier={PLAFOND_TITRE}
          style={{ fontSize: TAILLE_TITRE_TUILE, alignSelf: 'stretch' }}
        >
          {t(`app.applications.noms.${cle}`)}
        </Text>
      </Appui>
    </View>
  );
}

function Groupe({ titre, rubriques, ouvrir, nombres }) {
  return (
    <View className="mt-2 px-3">
      {titre ? <Text className="px-1 pb-1 pt-2 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{titre}</Text> : null}
      <View className="flex-row flex-wrap">
        {rubriques.map((r) => (
          <Tuile key={r.cle} cle={r.cle} nombre={nombres[moduleDeTuile(r.cle)] || 0} onPress={() => ouvrir(r.chemin)} />
        ))}
      </View>
    </View>
  );
}

/**
 * Ouverte par l'onglet Applications ou par un retour sans pile (navigation/applications.js). Toucher une
 * tuile ferme la feuille et pousse l'écran : son retour ramène à l'onglet d'où l'on vient. Fermée par la
 * croix, le glissé vers le bas, le fond ou le retour d'Android (verre/Feuille.jsx).
 * `role` : 'enseignant' montre ses classes (MOB-16, lot 1a) ; sinon Études et Ressources.
 */
export default function FeuilleApplications({ role = 'etudiant' }) {
  const enseignant = role === 'enseignant';
  const router = useRouter();
  const { t } = useTranslation();
  const ouverte = useSyncExternalStore(suivreApplications, applicationsOuvertes);
  const [absencesVisibles, setAbsencesVisibles] = useState(true);
  const [projetsVisibles, setProjetsVisibles] = useState(true);
  const nombres = nombresParModule(useSyncExternalStore(suivreNonLues, nonLuesCourantes));
  const titre = t('app.applications.titre');

  useEffect(() => {
    if (!ouverte) return undefined;
    // Le lecteur d'écran dit ce qui vient de s'ouvrir ; la fenêtre de la feuille prend son focus
    annoncer(titre);
    // Les sondes des tuiles étudiantes ne concernent pas la feuille de l'enseignant
    if (enseignant) return undefined;
    let vivant = true;
    sonderAbsences().then((ouvertes) => { if (vivant) setAbsencesVisibles(ouvertes); }).catch(() => {});
    sonderProjets().then((ouverts) => { if (vivant) setProjetsVisibles(ouverts); }).catch(() => {});
    return () => { vivant = false; };
  }, [ouverte, titre, enseignant]);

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
        {enseignant ? (
          <Groupe rubriques={RUBRIQUES_ENSEIGNANT} ouvrir={ouvrir} nombres={nombres} />
        ) : (
          <>
            <Groupe titre={t('app.applications.groupes.etudes')} rubriques={rubriquesEtudesVisibles(absencesVisibles, projetsVisibles)} ouvrir={ouvrir} nombres={nombres} />
            <Groupe titre={t('app.applications.groupes.ressources')} rubriques={RUBRIQUES_RESSOURCES} ouvrir={ouvrir} nombres={nombres} />
          </>
        )}
        <DecorFond />
      </ScrollView>
      </View>
    </Feuille>
  );
}
