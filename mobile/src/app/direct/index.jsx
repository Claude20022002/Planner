// Rôle : Quiz et jeux de l'enseignant (MOB-23, lot 1) : liste, choix de la classe, lancement, puis le pilotage.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { chargerMesClasses } from '../../classes/api';
import { chargerJeux, chargerQuizStudio, lancerJeu, lancerQuiz } from '../../direct/lancer';
import { revenirVersApplications } from '../../navigation/applications';
import { JEUX, libelle, modesDuJeu } from '../../../../shared/jeux/catalogue.js';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import { phraseRefus } from '../../refus/phrase';

export default function QuizEtJeux() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [quiz, setQuiz] = useState([]);
  const [jeux, setJeux] = useState(JEUX);
  const [classes, setClasses] = useState([]);
  const [lecture, setLecture] = useState(null);
  const [choix, setChoix] = useState(null);
  const [refus, setRefus] = useState('');

  const charger = useCallback(() => {
    setLecture(null);
    Promise.all([chargerQuizStudio(), chargerJeux().catch(() => null), chargerMesClasses()])
      .then(([liste, accueil, mes]) => {
        setQuiz((Array.isArray(liste) ? liste : []).filter((q) => q.nature !== 'questionnaire' && q.nb_questions > 0 && !q.a_relire));
        if (accueil?.jeux) setJeux(accueil.jeux);
        setClasses(Array.isArray(mes) ? mes : []);
      })
      .catch((erreur) => setLecture(classerLecture(erreur)));
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const lancer = async (classe, mode) => {
    setRefus('');
    try {
      const suite = choix?.type === 'quiz'
        ? await lancerQuiz({ idQuestionnaire: choix.id, idGroupe: classe.id_groupe })
        : await lancerJeu({ codeJeu: choix.code, idCours: classe.id_cours, mode: mode || 'individuel' });
      setChoix(null);
      router.push(suite.chemin);
    } catch (erreur) {
      setRefus(phraseRefus(t, erreur, 'app.pilotage.lancerEchec'));
    }
  };

  return (
    <Ecran titre={t('app.pilotage.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => revenirVersApplications(router)} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.pilotage.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {refus ? <Text className="px-4 font-texte text-sm text-lettre">{refus}</Text> : null}
      <ScrollView>
        <Text className="px-4 pb-1 pt-2 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.pilotage.quiz')}</Text>
        {!quiz.length && !lecture ? <EtatLecture etat="vide" phrase={t('app.pilotage.aucunQuiz')} /> : null}
        {quiz.map((q) => (
          <Appui key={q.id_questionnaire} onPress={() => setChoix({ type: 'quiz', id: q.id_questionnaire })} accessibilityRole="button" accessibilityLabel={`${q.titre}. ${t('app.pilotage.lancer')}`} className="mx-4 mb-2 min-h-12 justify-center rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre">{q.titre}</Text>
            <Text className="font-texte text-sm text-accent">{t('app.pilotage.lancer')}</Text>
          </Appui>
        ))}
        <Text className="px-4 pb-1 pt-4 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.pilotage.jeux')}</Text>
        {jeux.map((jeu) => (
          <Appui key={jeu.code} onPress={() => setChoix({ type: 'jeu', code: jeu.code, modes: modesDuJeu(jeu) })} accessibilityRole="button" accessibilityLabel={`${libelle(jeu.titre, i18n.language)}. ${t('app.pilotage.lancer')}`} className="mx-4 mb-2 min-h-12 justify-center rounded-petit bg-cellule px-4 py-3">
            <Text className="font-demi text-base text-lettre">{libelle(jeu.titre, i18n.language)}</Text>
            <Text className="font-texte text-sm text-accent">{t('app.pilotage.lancer')}</Text>
          </Appui>
        ))}
        {choix ? (
          <View className="gap-2 px-4 py-3">
            <Text className="font-demi text-base text-lettre">{t('app.pilotage.choisirGroupe')}</Text>
            {!classes.length ? <Text className="font-texte text-sm text-lettre">{t('app.pilotage.aucuneClasse')}</Text> : null}
            {classes.map((c) => (
              <View key={`${c.id_cours}-${c.id_groupe}`} className="gap-2">
                <Appui onPress={() => lancer(c, choix.modes?.[0])} accessibilityRole="button" className="min-h-12 justify-center rounded-petit bg-cellule px-4">
                  <Text className="font-texte text-base text-lettre">{c.nom_cours} · {c.nom_groupe}</Text>
                </Appui>
                {choix.type === 'jeu' && (choix.modes ?? []).length > 1 ? (
                  <View className="flex-row gap-2">
                    {choix.modes.map((mode) => (
                      <View key={mode} className="flex-1">
                        <Appui onPress={() => lancer(c, mode)} accessibilityRole="button" className="min-h-12 items-center justify-center rounded-petit border border-filet px-2">
                          <Text className="text-center font-texte text-sm text-lettre">{t(`app.pilotage.${mode}`)}</Text>
                        </Appui>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
