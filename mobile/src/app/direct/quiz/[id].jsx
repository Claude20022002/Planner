// Rôle : pilotage d'un quiz en direct (MOB-23, lot 1 ; MOB-25, lot B) : code et QR en grand, réponses qui arrivent, correction, classement ; écran allumé ; l'action de l'étape reste fixe en bas.
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../../board/Ecran';
import CodeAcces from '../../../direct/CodeAcces';
import useEcranAllume from '../../../direct/ecranAllume';
import { agirQuizDirect, lienQrQuiz, vueQuizDirect } from '../../../direct/lancer';
import Classement from '../../../direct/suivi/Classement';
import EtapeCorrection from '../../../direct/suivi/EtapeCorrection';
import EtapeQuestion from '../../../direct/suivi/EtapeQuestion';
import { cheminResultats } from '../../../enseignant/quiz/historique';
import usePilotage, { confirmerTerminer, phraseAction } from '../../../direct/usePilotage';
import Appui from '../../../ui/Appui';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture from '../../../ui/EtatLecture';
import PiedAction from '../../../ui/PiedAction';

/** Le bouton plein de chaque étape : la suite naturelle, et son action chez Planner. */
const SUITE = {
  attente: () => ['commencer', 'suivante'],
  question: () => ['fermerReponses', 'fermer'],
  correction: (vue) => [vue.index + 1 >= vue.total ? 'derniere' : 'suivante', 'suivante'],
  classement: (vue) => [vue.index + 1 >= vue.total ? 'derniere' : 'suivante', 'suivante'],
};

function Attente({ vue }) {
  const { t } = useTranslation();
  return (
    <>
      <CodeAcces code={vue.code} lien={lienQrQuiz(vue.code)} />
      <Text className="px-4 text-center font-demi text-base text-lettre" accessibilityLiveRegion="polite">{t('app.pilotage.joueurs', { count: vue.joueurs ?? 0 })}</Text>
      <View className="flex-row flex-wrap justify-center gap-2 px-4 pt-3">
        {(vue.arrivees ?? []).map((nom, i) => <Text key={`${i}-${nom}`} className="overflow-hidden rounded-pilule bg-cellule px-3 py-1 font-texte text-sm text-lettre">{nom}</Text>)}
      </View>
    </>
  );
}

export default function PilotageQuiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [suivi, setSuivi] = useState(false);
  const lire = useCallback((session) => vueQuizDirect(session, { suivi }), [suivi]);
  const { vue, recu, lecture, envoi, erreurAction, charger, envoyer } = usePilotage({ id, lire, intervalle: 2000 });
  useEcranAllume(Boolean(vue) && vue.etape !== 'termine');

  const agir = (action) => envoyer(() => agirQuizDirect(id, action));
  const phrase = phraseAction(t, erreurAction);
  const enQuestion = vue?.question && (vue.etape === 'question' || vue.etape === 'correction');
  const suite = vue ? SUITE[vue.etape]?.(vue) : null;

  return (
    <Ecran titre={vue?.titre || t('app.pilotage.titre')} espaces={false} retour={<BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.pilotage.introuvable')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!vue && !lecture ? <EtatLecture etat="chargement" /> : null}
      {vue ? (
        <ScrollView>
          {vue.etape === 'attente' ? <Attente vue={vue} /> : null}
          <View className="gap-4 px-4">
            {enQuestion ? (
              <View className="gap-1">
                <Text className="font-texte text-sm text-lettre-attenuee">{t('app.pilotage.progression', { n: vue.index + 1, total: vue.total })}</Text>
                <Text className="font-gras text-lg text-lettre" accessibilityRole="header">{vue.question.enonce}</Text>
              </View>
            ) : null}
            {enQuestion && vue.etape === 'question' ? <EtapeQuestion key={vue.index} vue={vue} recu={recu} suivi={suivi} onSuivi={setSuivi} /> : null}
            {enQuestion && vue.correction ? <EtapeCorrection key={vue.index} vue={vue} /> : null}
            {vue.etape === 'termine' ? <Text className="font-texte text-base text-lettre">{t('app.pilotage.termine')}</Text> : null}
            {vue.etape === 'classement' || vue.etape === 'termine' ? <Classement classement={vue.classement} equipes={vue.equipes} /> : null}
          </View>
          <View className="gap-3 px-4 pb-10 pt-4">
            {vue.etape === 'correction' ? (
              <Appui onPress={() => agir('classement')} disabled={envoi} accessibilityRole="button" accessibilityLabel={t('app.pilotage.classement')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
                <Text className="font-demi text-base text-lettre">{t('app.pilotage.classement')}</Text>
              </Appui>
            ) : null}
            {vue.etape !== 'termine' ? (
              <Appui onPress={() => confirmerTerminer(t, () => agir('terminer'))} disabled={envoi} accessibilityRole="button" accessibilityLabel={t('app.pilotage.terminer')} className="min-h-12 items-center justify-center px-4">
                <Text className="font-demi text-base text-lettre-attenuee">{t('app.pilotage.terminer')}</Text>
              </Appui>
            ) : null}
          </View>
        </ScrollView>
      ) : null}
      {suite ? <PiedAction libelle={t(`app.pilotage.${suite[0]}`)} onPress={() => agir(suite[1])} envoi={envoi} refus={phrase} /> : null}
      {vue?.etape === 'termine' ? <PiedAction libelle={t('app.quizProf.voirResultats')} onPress={() => router.replace(cheminResultats(id))} /> : null}
    </Ecran>
  );
}
