// Rôle : page d'une classe de l'enseignant (MOB-25, lot A) : une ligne par partie avec son nombre et ce qui attend ; chacune ouvre son écran, où se trouve son action d'ajout.
// Une adresse `?partie=…` (notification, « Écrire au groupe » d'une séance) ouvre l'écran de cette partie.
import { View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import FileText from 'lucide-react-native/icons/file-text';
import Megaphone from 'lucide-react-native/icons/megaphone';
import MessageCircleQuestion from 'lucide-react-native/icons/message-circle-question-mark';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Users from 'lucide-react-native/icons/users';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../shared/fonctions.js';
import { annoncesDuGroupe } from '../../../classes/annonces';
import { compterSupports } from '../../../classes/api';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import LigneAppel from '../../../classes/LigneAppel';
import LignePartie from '../../../classes/LignePartie';
import PerdusEnCours from '../../../classes/PerdusEnCours';
import { cheminDePartie, cheminDesSondages } from '../../../classes/parties';
import { dernierSupport, plusRecente } from '../../../classes/resume';
import { useClasse } from '../../../classes/useClasse';
import { useResumeClasse } from '../../../classes/useResumeClasse';
import { jour } from '../../../quand';
import Groupe from '../../../ui/Groupe';

export default function UneClasse() {
  const { classe, partie, ecrire } = useLocalSearchParams();
  const page = `/classes/${classe}`;
  const chemin = partie ? cheminDePartie(classe, partie, { saisie: ecrire === '1' }) : page;
  return chemin === page ? <PageDeClasse /> : <Redirect href={chemin} />;
}

function PageDeClasse() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const classe = useClasse();
  const { eleves, annonces, quiz, questions, sondages, devoirs } = useResumeClasse(classe);
  const { cle, idGroupe, espace } = classe;
  const groupe = espace?.classe?.nom_groupe;

  const ouvrir = (partie) => () => router.push(cheminDePartie(cle, partie));
  const dater = (texte, date) => (date ? t(texte, { date: jour(date, i18n.language) }) : null);
  const auMoins = ({ nombre, plus }) => (plus ? `${nombre}+` : nombre);
  const envoyees = annonces ? annoncesDuGroupe(annonces, groupe) : null;
  const attente = questions?.attente;

  return (
    <EcranClasse
      titre={espace?.classe?.nom_cours || t('app.classes.titre')}
      sousTitre={groupe}
      classe={classe}
      retour="/classes"
    >
      <View className="pb-10">
        <PerdusEnCours idCours={classe.idCours} idGroupe={idGroupe} />
        <Groupe>
          <LigneAppel key="appel" cle={cle} idCours={classe.idCours} idGroupe={idGroupe} />
          <LignePartie key="eleves" icone={Users} titre={t('app.classes.parties.eleves')} nombre={eleves} onPress={ouvrir('eleves')} />
          <LignePartie key="supports" icone={FileText} titre={t('app.classes.parties.supports')} nombre={compterSupports(espace)} phrase={dater('app.classes.dernierSupport', dernierSupport(espace))} onPress={ouvrir('supports')} />
          <LignePartie key="annonces" icone={Megaphone} titre={t('app.classes.parties.annonces')} nombre={envoyees?.length} phrase={dater('app.classes.derniereAnnonce', plusRecente(envoyees?.map((a) => a.date)))} onPress={ouvrir('annonces')} />
          {DEVOIRS_FICHIER_ACTIFS ? <LignePartie key="devoirs" icone={ClipboardList} titre={t('app.devoirsEnseignant.partie')} nombre={devoirs} onPress={ouvrir('devoirs')} /> : null}
          <LignePartie key="quiz" icone={ListChecks} titre={t('app.quizProf.titre')} nombre={quiz?.nombre} phrase={quiz?.ouverts ? t('app.classes.enCours', { count: quiz.ouverts }) : null} onPress={() => router.push(`/quiz-enseignant?groupe=${idGroupe}`)} />
          {questions ? (
            <LignePartie
              key="questions"
              icone={MessageCircleQuestion}
              titre={t('app.questionsClasse.partie')}
              nombre={questions.total ? auMoins(questions.total) : undefined}
              attend
              phrase={attente?.nombre ? t(attente.plus ? 'app.classes.sansReponsePlus' : 'app.classes.sansReponse', { nombre: attente.nombre }) : null}
              onPress={ouvrir('questions')}
            />
          ) : null}
          {sondages ? (
            <LignePartie
              key="sondages"
              icone={ChartColumn}
              titre={t('app.classes.parties.sondages')}
              nombre={sondages.nombre}
              phrase={sondages.ouverts ? t('app.classes.enCours', { count: sondages.ouverts }) : null}
              onPress={() => router.push(cheminDesSondages(cle, nomClasse(espace)))}
            />
          ) : null}
        </Groupe>
      </View>
    </EcranClasse>
  );
}
