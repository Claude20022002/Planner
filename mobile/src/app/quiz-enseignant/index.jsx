// Rôle : Mes quiz de l'enseignant (MOB-16 lot 6, MOB-23 lot 5) : ses quiz, ses passations récentes, « Nouveau QCM » et « Générer avec l'IA ».
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { creerQuiz, listerPassations, listerQuiz } from '../../enseignant/quiz/api';
import { compte } from '../../enseignant/quiz/compte';
import { estOuverte } from '../../enseignant/quiz/passation';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { revenirVersApplications } from '../../navigation/applications';
import { phraseRefus } from '../../refus/phrase';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

const Titre = ({ children }) => (
  <Text className="px-4 pb-1 pt-4 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">
    {children}
  </Text>
);

/** Ce que la carte dit d'un quiz : questions, à relire, génération en cours, passations ouvertes. */
const etatQuiz = (q, t) => {
  if (q.generation?.statut === 'en_cours') return t('app.quizProf.enCours');
  const morceaux = [compte(t, 'app.quizProf.questions', q.nb_questions ?? 0)];
  if (q.a_relire) morceaux.push(compte(t, 'app.quizProf.aRelire', q.a_relire));
  if (q.passations_ouvertes) morceaux.push(compte(t, 'app.quizProf.ouvertes', q.passations_ouvertes));
  return morceaux.join(' · ');
};

export default function MesQuiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const [quiz, setQuiz] = useState([]);
  const [passations, setPassations] = useState([]);
  const [lecture, setLecture] = useState(null);
  const [nouveau, setNouveau] = useState(false);
  const [titre, setTitre] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [refus, setRefus] = useState('');

  const charger = useCallback(() => {
    setLecture(null);
    Promise.all([listerQuiz(), listerPassations()])
      .then(([liste, sessions]) => {
        setQuiz(liste);
        setPassations(sessions.filter(estOuverte).slice(0, 10));
      })
      .catch((e) => setLecture(classerLecture(e)));
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const creer = async () => {
    setRefus('');
    setEnvoi(true);
    try {
      const cree = await creerQuiz(titre);
      setNouveau(false);
      setTitre('');
      router.push({ pathname: '/quiz-enseignant/[id]', params: { id: String(cree.id_questionnaire), ajouter: '1' } });
    } catch (e) {
      setRefus(phraseRefus(t, e, 'app.quizProf.actionEchec'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Ecran titre={t('app.quizProf.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="flex-row flex-wrap gap-2 px-4 pt-3">
          <Appui onPress={() => setNouveau(!nouveau)} accessibilityRole="button" accessibilityState={{ expanded: nouveau }} exterieur="flex-1" className="min-h-12 items-center justify-center rounded-petit bg-accent px-3">
            <Text className="font-demi text-base text-sur-accent">{t('app.quizProf.nouveau')}</Text>
          </Appui>
          <Appui onPress={() => router.push('/quiz-enseignant/generer')} accessibilityRole="button" exterieur="flex-1" className="min-h-12 items-center justify-center rounded-petit border border-filet px-3">
            <Text className="font-demi text-base text-accent">{t('app.quizProf.generer')}</Text>
          </Appui>
        </View>
        {nouveau ? (
          <View className="mx-4 mt-3 gap-3 rounded-carte bg-cellule p-4">
            <ChampTexte libelle={t('app.quizProf.titreQuiz')} aide={t('app.quizProf.titreAide')} value={titre} onChangeText={setTitre} maxLength={200} />
            {refus ? <Text className="font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
            <BoutonEnvoi titre={t('app.quizProf.creer')} onPress={creer} envoi={envoi} raison={titre.trim().length < 2 ? t('app.quizProf.titreManquant') : ''} />
          </View>
        ) : null}
        {passations.length ? <Titre>{t('app.quizProf.passations')}</Titre> : null}
        {passations.map((s) => (
          <Appui key={s.id_session} onPress={() => router.push({ pathname: '/quiz-enseignant/passation/[id]', params: { id: String(s.id_session) } })} accessibilityRole="button" className="mx-4 mb-2 min-h-12 justify-center rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre">{s.titre}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">
              {s.code} · {t('app.quizProf.rendues')} : {s.copies_rendues ?? 0}
            </Text>
          </Appui>
        ))}
        <Titre>{t('app.quizProf.mesQuiz')}</Titre>
        {!quiz.length && !lecture ? <EtatLecture etat="vide" phrase={t('app.quizProf.aucunQuiz')} /> : null}
        {quiz.map((q) => (
          <Appui key={q.id_questionnaire} onPress={() => router.push({ pathname: '/quiz-enseignant/[id]', params: { id: String(q.id_questionnaire) } })} accessibilityRole="button" className="mx-4 mb-2 min-h-12 justify-center rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre">{q.titre}</Text>
            <Text className={`font-texte text-sm ${q.a_relire ? 'text-accent' : 'text-lettre-attenuee'}`}>{etatQuiz(q, t)}</Text>
          </Appui>
        ))}
        <View className="h-6" />
      </ScrollView>
    </Ecran>
  );
}
