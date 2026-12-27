// Rôle : « Créer » dans une classe de l'enseignant (MOB-25, lot A, avenant du 26 déc.) : une feuille avec ce qu'il peut donner à cette classe ; la classe choisie suit jusqu'à l'envoi.
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import FileText from 'lucide-react-native/icons/file-text';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Megaphone from 'lucide-react-native/icons/megaphone';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';
import { annoncer } from '../ui/annoncer';
import Defilement from '../verre/Defilement';
import Feuille from '../verre/Feuille';
import LignePartie from './LignePartie';
import { cheminDePartie, cheminDesSondages } from './parties';

/**
 * Une ligne par action. `ouverte` : l'école et le serveur la permettent ; sinon elle n'est pas montrée.
 * Des annonces illisibles restent proposées (le serveur tranche à l'envoi) ; seul un refus connu les retire.
 */
const ACTIONS = [
  { cle: 'support', icone: FileText, ouverte: () => true, chemin: ({ cle }) => cheminDePartie(cle, 'supports', { saisie: true }) },
  { cle: 'annonce', icone: Megaphone, ouverte: ({ publiable }) => publiable !== false, chemin: ({ cle }) => cheminDePartie(cle, 'annonces', { saisie: true }) },
  { cle: 'quiz', icone: ListChecks, ouverte: () => true, chemin: ({ idGroupe }) => `/quiz-enseignant?groupe=${idGroupe}` },
  { cle: 'sondage', icone: ChartColumn, ouverte: ({ sondages }) => Boolean(sondages), chemin: ({ cle, nom }) => cheminDesSondages(cle, nom, { saisie: true }) },
  { cle: 'devoir', icone: ClipboardList, ouverte: () => DEVOIRS_FICHIER_ACTIFS, chemin: ({ cle }) => cheminDePartie(cle, 'devoirs', { saisie: true }) },
];

/** `classe` : `{ cle, idGroupe, groupe, nom, publiable, sondages }`, ce que la page d'une classe a lu. */
export default function FeuilleCreer({ visible, fermer, classe }) {
  const { t } = useTranslation();
  const router = useRouter();
  const titre = t('app.classes.creerPour', { classe: classe.groupe });

  useEffect(() => {
    if (visible) annoncer(titre);
  }, [visible, titre]);

  // L'écran d'abord, puis la feuille se ferme : fermée d'abord, sa fenêtre avalait la navigation (feuille Applications, 13 déc.)
  const ouvrir = (chemin) => () => {
    router.push(chemin);
    fermer();
  };

  return (
    <Feuille visible={visible} fermer={fermer} titre={titre} douce style={{ maxHeight: '90%' }}>
      <Defilement style={{ flexShrink: 1 }}>
        {ACTIONS.filter((a) => a.ouverte(classe)).map((a) => (
          <LignePartie key={a.cle} icone={a.icone} titre={t(`app.classes.creations.${a.cle}`)} phrase={t(`app.classes.creations.${a.cle}Aide`)} onPress={ouvrir(a.chemin(classe))} />
        ))}
      </Defilement>
    </Feuille>
  );
}
