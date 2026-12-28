// Rôle : Quiz de l'enseignant (MOB-16 lot 6, MOB-23 lot 5, MOB-25 lot A) : nouveau quiz, quiz en cours, tous ses quiz, ceux déjà donnés et leur relance. Ouvert depuis une classe (`?groupe=`), il montre ce qu'elle fait, ce qu'elle a reçu, puis les autres quiz prêts, et la classe suit jusqu'à « Donner ».
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran from '../../board/Ecran';
import { chargerMesClasses } from '../../classes/api';
import { listerPassations, listerQuiz } from '../../enseignant/quiz/api';
import { compte } from '../../enseignant/quiz/compte';
import { classeSuivie, groupesDe } from '../../enseignant/quiz/donner';
import { deLaClasse, rangerPassations } from '../../enseignant/quiz/historique';
import { LigneDonnee, LigneEnCours } from '../../enseignant/quiz/LignePassation';
import ListeParDix from '../../enseignant/quiz/ListeParDix';
import NouveauQuiz from '../../enseignant/quiz/NouveauQuiz';
import { etatOuverture } from '../../enseignant/quiz/passation';
import TitreListe from '../../enseignant/quiz/TitreListe';
import { revenirVersApplications } from '../../navigation/applications';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import Groupe from '../../ui/Groupe';
import Icone from '../../ui/Icone';

/** « 10 questions, dont 4 à relire » */
const etatQuiz = (q, t) => {
  if (q.generation?.statut === 'en_cours') return t('app.quizProf.enCours');
  const questions = compte(t, 'app.quizProf.questions', q.nb_questions ?? 0);
  return q.a_relire ? t('app.quizProf.dontARelire', { questions, n: q.a_relire }) : questions;
};

/** `groupe` : la classe d'où l'on vient. Un quiz prêt s'ouvre alors sur « Donner aux étudiants » ; sinon, sur ses questions. */
function LigneQuiz({ quiz, groupe }) {
  const { t } = useTranslation();
  const router = useRouter();
  const etat = etatQuiz(quiz, t);
  const pathname = groupe && etatOuverture(quiz).pret ? '/quiz-enseignant/donner/[id]' : '/quiz-enseignant/[id]';
  return (
    <Appui onPress={() => router.push({ pathname, params: { id: String(quiz.id_questionnaire), ...classeSuivie(groupe) } })} accessibilityRole="button" accessibilityLabel={`${quiz.titre}, ${etat}`} className="min-h-[64px] flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="font-demi text-base text-lettre">{quiz.titre}</Text>
        <Text className={`font-texte text-sm ${quiz.a_relire ? 'text-accent' : 'text-lettre-attenuee'}`}>{etat}</Text>
      </View>
      <Icone de={ChevronRight} taille={20} />
    </Appui>
  );
}

export default function Quiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const { groupe } = useLocalSearchParams();
  const [lu, setLu] = useState(null);
  const [lecture, setLecture] = useState(null);

  const charger = useCallback(() => {
    setLecture(null);
    // Sans les classes, les lignes perdent seulement leur nom de classe
    Promise.all([listerQuiz(), listerPassations(), chargerMesClasses().catch(() => [])])
      .then(([quiz, passations, lues]) => {
        const classes = Array.isArray(lues) ? lues : [];
        setLu({ quiz, groupes: groupesDe(classes), ...rangerPassations(passations, quiz, classes) });
      })
      .catch((e) => setLecture(classerLecture(e)));
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const retour = () => (groupe && !router.canGoBack() ? router.replace('/classes') : revenirVersApplications(router));
  const titreListe = t(groupe ? 'app.quizProf.prendre' : 'app.quizProf.tous');
  const { enCours = [], donnes = [], quiz = [] } = lu && groupe ? deLaClasse(lu, groupe) : (lu ?? {});
  // Depuis une classe, ce qu'elle a reçu passe devant les autres quiz ; dans Quiz, la banque passe devant l'historique
  const banque = quiz.length ? (
    <View key="banque">
      <TitreListe>{titreListe}</TitreListe>
      <ListeParDix liste={quiz} libelle={titreListe} rendre={(q) => <LigneQuiz key={q.id_questionnaire} quiz={q} groupe={groupe} />} />
    </View>
  ) : null;
  const historique = donnes.length ? (
    <View key="historique">
      <TitreListe>{t('app.quizProf.dejaDonnes')}</TitreListe>
      <ListeParDix liste={donnes} libelle={t('app.quizProf.dejaDonnes')} rendre={(p) => <LigneDonnee key={p.id_session} passation={p} />} />
    </View>
  ) : null;
  const nomDuGroupe = groupe ? lu?.groupes.find((g) => String(g.id) === String(groupe))?.nom : null;
  return (
    <Ecran titre={t('app.quizProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={retour} />}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {nomDuGroupe ? <Text className="px-4 font-texte text-base text-lettre-attenuee">{t('app.quizProf.pourClasse', { classe: nomDuGroupe })}</Text> : null}
        {lecture ? <EtatLecture etat={lecture} phrase={t('app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
        <NouveauQuiz groupe={groupe} />
        {!lu && !lecture ? <EtatLecture etat="chargement" /> : null}
        {lu ? (
          <View className="pb-10">
            {enCours.length ? <TitreListe>{t('app.quizProf.enCoursTitre')}</TitreListe> : null}
            <Groupe>{enCours.map((p) => <LigneEnCours key={p.id_session} passation={p} />)}</Groupe>
            {!lu.quiz.length ? <EtatLecture etat="vide" phrase={t('app.quizProf.aucunQuiz')} /> : null}
            {groupe ? [historique, banque] : [banque, historique]}
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
