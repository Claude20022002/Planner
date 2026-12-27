// Rôle : donner un quiz (MOB-25, lot A) : quelle classe, puis en direct (une seule classe) ou à faire seul (une passation par classe, date facultative). « Relancer » arrive ici avec la classe et le mode d'avant, « Créer » avec la classe.
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { aujourdhui } from '../../../../../shared/dates.js';
import Ecran from '../../../board/Ecran';
import { chargerMesClasses } from '../../../classes/api';
import { listerPassations, lireQuiz } from '../../../enseignant/quiz/api';
import { compte } from '../../../enseignant/quiz/compte';
import { classeSuivie, donnerQuiz, groupesDe } from '../../../enseignant/quiz/donner';
import LigneChoix from '../../../enseignant/quiz/LigneChoix';
import { estRefusRelecture, phraseNonPret } from '../../../enseignant/quiz/passation';
import { sePoseEnDirect } from '../../../enseignant/quiz/question';
import RecusQuiz from '../../../enseignant/quiz/RecusQuiz';
import TitreListe from '../../../enseignant/quiz/TitreListe';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import ChampDate from '../../../formulaire/ChampDate';
import { phraseRefus } from '../../../refus/phrase';
import { annoncer } from '../../../ui/annoncer';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import ErreurAction from '../../../ui/ErreurAction';
import EtatLecture, { classerLecture } from '../../../ui/EtatLecture';
import Groupe from '../../../ui/Groupe';

const MODES = ['direct', 'seul'];

const phraseEchec = (t, erreur) => {
  if (erreur?.code === 'QUESTIONS_HORS_DIRECT') return t('app.quizProf.horsDirect');
  if (erreur?.code === 'RESEAU' || erreur?.statut === 0 || erreur?.statut >= 502) return t('app.quizProf.donnerPerdu');
  return phraseRefus(t, erreur, 'app.quizProf.donnerEchec');
};

export default function DonnerQuiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, groupe: groupeDAvant, mode: modeDAvant } = useLocalSearchParams();
  const [lu, setLu] = useState(null);
  const [lecture, setLecture] = useState(null);
  const [choisis, setChoisis] = useState(groupeDAvant ? [Number(groupeDAvant)] : []);
  const [mode, setMode] = useState(MODES.includes(modeDAvant) ? modeDAvant : null);
  const [jour, setJour] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [recus, setRecus] = useState([]);
  const [echecs, setEchecs] = useState([]);
  // Les passations d'avant l'écran : elles disent, après un échec, laquelle vient d'ici
  const connues = useRef(null);

  const charger = useCallback(async () => {
    setLecture(null);
    try {
      const [quiz, classes, passations] = await Promise.all([lireQuiz(id), chargerMesClasses(), connues.current ? null : listerPassations(id)]);
      connues.current ??= new Set(passations.map((p) => p.id_session));
      setLu({ quiz, groupes: groupesDe(classes) });
    } catch (e) {
      setLecture(classerLecture(e));
    }
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const groupes = (lu?.groupes ?? []).filter((g) => !recus.some((r) => r.groupe.id === g.id));
  const cibles = groupes.filter((g) => choisis.includes(g.id));
  const direct = mode === 'direct';
  const nonPret = lu ? phraseNonPret(lu.quiz, t) : '';
  const fini = recus.length > 0 && !echecs.length;

  const cocher = (idGroupe) => setChoisis((avant) => {
    if (avant.includes(idGroupe)) return avant.filter((x) => x !== idGroupe);
    return direct ? [idGroupe] : [...avant, idGroupe];
  });

  const raison = () => {
    if (!cibles.length) return t('app.quizProf.classeManquante');
    if (!mode) return t('app.quizProf.modeManquant');
    if (direct && lu.quiz.questions?.some((q) => q.type && !sePoseEnDirect(q.type))) return t('app.quizProf.horsDirect');
    return direct && cibles.length > 1 ? t('app.quizProf.uneSeuleClasse') : '';
  };

  const donner = async () => {
    setEnvoi(true);
    const resultat = await donnerQuiz({ idQuiz: Number(id), mode, groupes: cibles, jour, connues: connues.current, reprise: echecs.length > 0 });
    setEnvoi(false);
    const tous = [...recus, ...resultat.recus];
    if (tous.length === 1 && !resultat.echecs.length) {
      router.replace(tous[0].chemin);
      return;
    }
    setRecus(tous);
    setEchecs(resultat.echecs);
    if (!resultat.echecs.length) annoncer(compte(t, 'app.quizProf.donneA', tous.length));
    // Une question de l'IA non relue, vue ailleurs (le site) : le quiz se relit et dit combien il en reste
    if (resultat.echecs.some((e) => estRefusRelecture(e.erreur))) charger();
  };

  return (
    <Ecran titre={t('app.quizProf.donner')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/quiz-enseignant'))} />}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {lu ? <Text className="px-4 font-texte text-base text-lettre-attenuee">{lu.quiz.titre}</Text> : null}
        {lecture ? <EtatLecture etat={lecture} phrase={t(lecture === 'introuvable' ? 'app.quizProf.quizIntrouvable' : 'app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
        {!lu && !lecture ? <EtatLecture etat="chargement" /> : null}
        {recus.length ? <RecusQuiz recus={recus} /> : null}
        {lu && !fini && nonPret ? (
          <View className="gap-3 px-4 pt-4">
            <Text className="font-texte text-base text-lettre" accessibilityLiveRegion="polite">{nonPret}</Text>
            <BoutonEnvoi titre={t('app.quizProf.voirQuestions')} onPress={() => router.push({ pathname: '/quiz-enseignant/[id]', params: { id: String(id), ...classeSuivie(groupeDAvant) } })} />
          </View>
        ) : null}
        {lu && !fini && !nonPret ? (
          <View className="pb-10">
            <TitreListe>{t('app.quizProf.quelleClasse')}</TitreListe>
            {!groupes.length ? <EtatLecture etat="vide" phrase={t('app.quizProf.aucuneClasse')} /> : null}
            <Groupe>
              {groupes.map((g) => <LigneChoix key={g.id} plusieurs titre={g.cours.join(', ')} detail={g.nom} actif={choisis.includes(g.id)} onPress={() => cocher(g.id)} />)}
            </Groupe>
            <TitreListe>{t('app.quizProf.comment')}</TitreListe>
            <View accessibilityRole="radiogroup">
              <Groupe>
                {MODES.map((m) => <LigneChoix key={m} titre={t(`app.quizProf.modes.${m}`)} detail={t(`app.quizProf.modes.${m}Aide`)} actif={mode === m} onPress={() => setMode(m)} />)}
              </Groupe>
            </View>
            {mode === 'seul' ? (
              <View className="gap-1 px-4 pt-4">
                <ChampDate libelle={t('app.quizProf.aRendre')} aide={t(jour ? 'app.quizProf.aRendreHeure' : 'app.quizProf.aRendreAide')} valeur={jour} onChoisir={setJour} min={aujourdhui()} />
                {jour ? (
                  <Appui onPress={() => setJour('')} accessibilityRole="button" accessibilityLabel={t('app.quizProf.sansDate')} exterieur="self-start" className="min-h-12 justify-center">
                    <Text className="font-demi text-base text-accent">{t('app.quizProf.sansDate')}</Text>
                  </Appui>
                ) : null}
              </View>
            ) : null}
            <View className="gap-3 px-4 pt-6">
              {echecs.map(({ groupe, erreur }) => <ErreurAction key={groupe.id}>{`${groupe.nom}. ${phraseEchec(t, erreur)}`}</ErreurAction>)}
              <BoutonEnvoi titre={t('app.quizProf.donnerLe')} onPress={donner} envoi={envoi} raison={raison()} />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
