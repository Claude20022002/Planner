// Rôle : un quiz de l'enseignant (MOB-16 lot 6, MOB-23 lot 5, MOB-25 lot B), en trois onglets comme Google Forms : ses questions, les réponses, les paramètres.
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Alert } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import Parties from '../../cours/Parties';
import { classeSuivie } from '../../enseignant/quiz/donner';
import OngletParametres from '../../enseignant/quiz/editeur/OngletParametres';
import OngletQuestions from '../../enseignant/quiz/editeur/OngletQuestions';
import OngletReponses from '../../enseignant/quiz/editeur/OngletReponses';
import useEditeurQuiz from '../../enseignant/quiz/editeur/useEditeurQuiz';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';

const ONGLETS = ['questions', 'reponses', 'parametres'];

export default function UnQuiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const navigation = useNavigation();
  const { id, ajouter, groupe } = useLocalSearchParams();
  const [onglet, setOnglet] = useState('questions');
  const editeur = useEditeurQuiz(id);
  const { quiz, lecture, charger, quitter, carte } = editeur;
  const ecrit = Boolean(carte);

  // Au retour de « Donner » ou du site, le quiz se relit ; une carte ouverte garde ce qui est écrit
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const partir = () => (router.canGoBack() ? router.back() : router.replace('/quiz-enseignant'));
  const retour = async () => {
    if (await quitter()) {
      partir();
      return;
    }
    Alert.alert(t('app.quizProf.quitterTitre'), t('app.quizProf.quitterTexte'), [
      { text: t('app.quizProf.continuer'), style: 'cancel' },
      { text: t('app.quizProf.quitterSans'), style: 'destructive', onPress: partir },
    ]);
  };

  // Une question en cours d'écriture : ni le geste de l'iPhone ni la touche d'Android ne la perdent
  useEffect(() => { navigation.setOptions({ gestureEnabled: !ecrit }); }, [navigation, ecrit]);
  useEffect(() => {
    if (!ecrit) return undefined;
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => { retour(); return true; });
    return () => ecoute.remove();
  });

  const choisir = async (cle) => { if (cle === 'questions' || (await quitter())) setOnglet(cle); };
  const donner = async () => {
    if (await quitter()) router.push({ pathname: '/quiz-enseignant/donner/[id]', params: { id: String(id), ...classeSuivie(groupe) } });
  };

  return (
    <Ecran titre={quiz?.titre ?? t('app.quizProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={retour} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t(lecture === 'introuvable' ? 'app.quizProf.quizIntrouvable' : 'app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!quiz && !lecture ? <EtatLecture etat="chargement" /> : null}
      {quiz ? (
        <>
          <Parties parties={ONGLETS.map((cle) => ({ cle, libelle: t(`app.quizProf.onglets.${cle}`) }))} active={onglet} onChoisir={choisir} libelle={quiz.titre} />
          {onglet === 'questions' ? <OngletQuestions editeur={editeur} onDonner={donner} ajouter={ajouter === '1'} /> : null}
          {onglet === 'reponses' ? <OngletReponses quiz={quiz} /> : null}
          {onglet === 'parametres' ? <OngletParametres quiz={quiz} refus={editeur.refus} onModifier={editeur.modifier} /> : null}
        </>
      ) : null}
    </Ecran>
  );
}
