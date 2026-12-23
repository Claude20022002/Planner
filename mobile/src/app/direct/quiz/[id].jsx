// Rôle : pilotage d'un quiz en direct (MOB-23, lot 1) : code et QR en grand, avancer, terminer, écran allumé.
import { ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../../board/Ecran';
import CodeAcces from '../../../direct/CodeAcces';
import useEcranAllume from '../../../direct/ecranAllume';
import { agirQuizDirect, lienQrQuiz, vueQuizDirect } from '../../../direct/lancer';
import usePilotage, { confirmerTerminer, phraseAction } from '../../../direct/usePilotage';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture from '../../../ui/EtatLecture';

export default function PilotageQuiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { vue, lecture, envoi, erreurAction, charger, envoyer } = usePilotage({
    id, lire: vueQuizDirect, intervalle: 2000,
  });
  useEcranAllume(Boolean(vue) && vue.etape !== 'termine');

  const agir = (action) => envoyer(() => agirQuizDirect(id, action));
  const terminer = () => confirmerTerminer(t, () => agir('terminer'));
  const phrase = phraseAction(t, erreurAction);

  return (
    <Ecran titre={vue?.titre || t('app.pilotage.titre')} espaces={false} retour={<BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.pilotage.introuvable')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!vue && !lecture ? <EtatLecture etat="chargement" /> : null}
      {vue ? (
        <ScrollView>
          {vue.etape === 'attente' ? <CodeAcces code={vue.code} lien={lienQrQuiz(vue.code)} /> : null}
          {vue.etape !== 'attente' && vue.etape !== 'termine' ? <Text className="px-4 font-texte text-base text-lettre">{vue.question?.enonce}</Text> : null}
          {vue.etape === 'attente' ? <Text className="px-4 text-center font-texte text-sm text-lettre">{t('app.pilotage.joueurs', { count: vue.joueurs ?? 0 })}</Text> : null}
          {vue.etape === 'termine' ? <Text className="p-4 font-texte text-base text-lettre">{t('app.pilotage.termine')}</Text> : null}
          {vue.etape === 'attente' ? <BoutonEnvoi titre={t('app.pilotage.commencer')} onPress={() => agir('suivante')} envoi={envoi} classe="mx-4 mt-3" /> : null}
          {vue.etape === 'question' ? <BoutonEnvoi titre={t('app.pilotage.suivante')} onPress={() => agir('fermer')} envoi={envoi} classe="mx-4 mt-3" /> : null}
          {vue.etape === 'correction' ? <BoutonEnvoi titre={t('app.pilotage.classement')} onPress={() => agir('classement')} envoi={envoi} classe="mx-4 mt-3" /> : null}
          {vue.etape === 'classement' ? <BoutonEnvoi titre={t('app.pilotage.suivante')} onPress={() => agir('suivante')} envoi={envoi} classe="mx-4 mt-3" /> : null}
          {vue.etape !== 'termine' ? <BoutonEnvoi titre={t('app.pilotage.terminer')} onPress={terminer} envoi={envoi} classe="mx-4 mt-3" /> : null}
          {phrase ? <Text className="px-4 pt-2 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{phrase}</Text> : null}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
