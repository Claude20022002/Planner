// Rôle : un quiz de l'enseignant (MOB-16 lot 6, MOB-23 lot 5) : ses questions, la relecture de l'IA, l'ajout d'une question, l'ouverture d'une passation.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerMesClasses } from '../../classes/api';
import { ajouterQuestion, lireIa, lireQuiz, marquerRelue, modifierQuestion, regenererQuestion, supprimerQuestion } from '../../enseignant/quiz/api';
import CarteQuestion from '../../enseignant/quiz/CarteQuestion';
import EditeurQuestion from '../../enseignant/quiz/EditeurQuestion';
import { disponibilite } from '../../enseignant/quiz/generation';
import OuvrirPassation from '../../enseignant/quiz/OuvrirPassation';
import { brouillonVide, depuisQuestion } from '../../enseignant/quiz/question';
import { phraseRefus } from '../../refus/phrase';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import confirmer from '../../ui/confirmer';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

export default function UnQuiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, ajouter } = useLocalSearchParams();
  const [quiz, setQuiz] = useState(null);
  const [classes, setClasses] = useState([]);
  const [iaPossible, setIaPossible] = useState(false);
  const [lecture, setLecture] = useState(null);
  // null : aucun éditeur ; 'nouvelle' ; ou l'id de la question corrigée
  const [edition, setEdition] = useState(ajouter === '1' ? 'nouvelle' : null);
  const [occupe, setOccupe] = useState(null);
  const [refus, setRefus] = useState('');

  const charger = useCallback(() => {
    setLecture(null);
    Promise.all([lireQuiz(id), chargerMesClasses().catch(() => []), lireIa().catch(() => null)])
      .then(([q, mes, ia]) => {
        setQuiz(q);
        setClasses(Array.isArray(mes) ? mes : []);
        setIaPossible(disponibilite(ia).possible);
      })
      .catch((e) => setLecture(classerLecture(e)));
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  /** Une action sur une question, puis le quiz relu ; le refus s'affiche en haut de la liste. */
  const agir = async (idQuestion, action) => {
    setRefus('');
    setOccupe(idQuestion);
    try {
      await action();
      charger();
    } catch (e) {
      setRefus(phraseRefus(t, e, 'app.quizProf.actionEchec'));
    } finally {
      setOccupe(null);
    }
  };

  const supprimer = (q) =>
    confirmer({
      titre: t('app.quizProf.supprimerTitre'),
      message: t('app.quizProf.supprimerTexte'),
      annuler: t('app.quizProf.annuler'),
      action: t('app.quizProf.supprimer'),
      surAction: () => agir(q.id_question, () => supprimerQuestion(q.id_question)),
    });

  const enregistrer = async (corps, origine) => {
    if (origine) await modifierQuestion(origine.id_question, corps);
    else await ajouterQuestion(id, corps);
    setEdition(null);
    charger();
  };

  const questions = quiz?.questions ?? [];
  return (
    <Ecran titre={quiz?.titre ?? t('app.quizProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {quiz ? (
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="pt-3">
            <OuvrirPassation
              quiz={quiz}
              classes={classes}
              onRefusRelecture={charger}
              onOuverte={(session) => router.replace({ pathname: '/quiz-enseignant/passation/[id]', params: { id: String(session.id_session) } })}
            />
          </View>
          <Text className="px-4 pb-1 pt-2 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.quizProf.questionsTitre')}</Text>
          {refus ? <Text className="px-4 pb-2 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
          {!questions.length && edition !== 'nouvelle' ? <EtatLecture etat="vide" phrase={t('app.quizProf.aucuneQuestion')} /> : null}
          {questions.map((q, i) =>
            edition === q.id_question ? (
              <EditeurQuestion key={q.id_question} initial={depuisQuestion(q)} origine={q} onEnregistrer={(corps) => enregistrer(corps, q)} onFermer={() => setEdition(null)} />
            ) : (
              <CarteQuestion
                key={q.id_question}
                question={q}
                rang={i + 1}
                occupe={occupe === q.id_question}
                iaPossible={iaPossible}
                onModifier={() => setEdition(q.id_question)}
                onRelue={() => agir(q.id_question, () => marquerRelue(q.id_question))}
                onRegenerer={() => agir(q.id_question, () => regenererQuestion(q.id_question))}
                onSupprimer={() => supprimer(q)}
              />
            ),
          )}
          {edition === 'nouvelle' ? (
            <EditeurQuestion initial={brouillonVide('choix_unique')} onEnregistrer={(corps) => enregistrer(corps, null)} onFermer={() => setEdition(null)} />
          ) : (
            <Appui onPress={() => setEdition('nouvelle')} accessibilityRole="button" className="mx-4 mb-6 mt-1 min-h-12 items-center justify-center rounded-petit border border-filet px-4">
              <Text className="font-demi text-base text-accent">{t('app.quizProf.ajouter')}</Text>
            </Appui>
          )}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
