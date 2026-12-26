// Rôle : Quiz de l'enseignant (MOB-16 lot 6, MOB-23 lot 5, MOB-25 lot A) : nouveau quiz, quiz en cours, tous ses quiz, ceux déjà donnés et leur relance.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Ecran from '../../board/Ecran';
import { chargerMesClasses } from '../../classes/api';
import { listerPassations, listerQuiz } from '../../enseignant/quiz/api';
import { compte } from '../../enseignant/quiz/compte';
import { rangerPassations } from '../../enseignant/quiz/historique';
import { LigneDonnee, LigneEnCours } from '../../enseignant/quiz/LignePassation';
import ListeParDix from '../../enseignant/quiz/ListeParDix';
import NouveauQuiz from '../../enseignant/quiz/NouveauQuiz';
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

function LigneQuiz({ quiz }) {
  const { t } = useTranslation();
  const router = useRouter();
  const etat = etatQuiz(quiz, t);
  return (
    <Appui onPress={() => router.push({ pathname: '/quiz-enseignant/[id]', params: { id: String(quiz.id_questionnaire) } })} accessibilityRole="button" accessibilityLabel={`${quiz.titre}, ${etat}`} className="min-h-[64px] flex-row items-center gap-3 px-4 py-3">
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
  const [lu, setLu] = useState(null);
  const [lecture, setLecture] = useState(null);

  const charger = useCallback(() => {
    setLecture(null);
    // Sans les classes, les lignes perdent seulement leur nom de classe
    Promise.all([listerQuiz(), listerPassations(), chargerMesClasses().catch(() => [])])
      .then(([quiz, passations, classes]) => setLu({ quiz, ...rangerPassations(passations, quiz, Array.isArray(classes) ? classes : []) }))
      .catch((e) => setLecture(classerLecture(e)));
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  return (
    <Ecran titre={t('app.quizProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {lecture ? <EtatLecture etat={lecture} phrase={t('app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
        <NouveauQuiz />
        {!lu && !lecture ? <EtatLecture etat="chargement" /> : null}
        {lu ? (
          <View className="pb-10">
            {lu.enCours.length ? <TitreListe>{t('app.quizProf.enCoursTitre')}</TitreListe> : null}
            <Groupe>{lu.enCours.map((p) => <LigneEnCours key={p.id_session} passation={p} />)}</Groupe>
            <TitreListe>{t('app.quizProf.tous')}</TitreListe>
            {!lu.quiz.length ? <EtatLecture etat="vide" phrase={t('app.quizProf.aucunQuiz')} /> : null}
            <ListeParDix liste={lu.quiz} libelle={t('app.quizProf.tous')} rendre={(q) => <LigneQuiz key={q.id_questionnaire} quiz={q} />} />
            {lu.donnes.length ? <TitreListe>{t('app.quizProf.dejaDonnes')}</TitreListe> : null}
            <ListeParDix liste={lu.donnes} libelle={t('app.quizProf.dejaDonnes')} rendre={(p) => <LigneDonnee key={p.id_session} passation={p} />} />
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
