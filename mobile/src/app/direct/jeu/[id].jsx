// Rôle : pilotage d'un jeu lancé en classe (MOB-23, lot 1) : code et QR en grand, terminer, écran allumé.
import { ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../../board/Ecran';
import CodeAcces from '../../../direct/CodeAcces';
import useEcranAllume from '../../../direct/ecranAllume';
import { lienQrJeu, terminerJeu, vueJeuDirect } from '../../../direct/lancer';
import usePilotage, { confirmerTerminer, phraseAction } from '../../../direct/usePilotage';
import BoutonEnvoi from '../../../formulaire/BoutonEnvoi';
import BoutonEntete from '../../../ui/BoutonEntete';
import EtatLecture from '../../../ui/EtatLecture';

export default function PilotageJeu() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { vue, lecture, envoi, erreurAction, charger, envoyer } = usePilotage({
    id, lire: vueJeuDirect, intervalle: 3000,
  });
  const ouverte = vue?.statut === 'ouverte';
  useEcranAllume(ouverte);

  const terminer = () => confirmerTerminer(t, () => envoyer(() => terminerJeu(id)));
  const phrase = phraseAction(t, erreurAction);

  return (
    <Ecran titre={t('app.pilotage.titre')} espaces={false} retour={<BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.pilotage.introuvable')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {!vue && !lecture ? <EtatLecture etat="chargement" /> : null}
      {vue ? (
        <ScrollView>
          {ouverte ? <CodeAcces code={vue.code} lien={lienQrJeu(vue.code)} /> : <Text className="p-4 font-texte text-base text-lettre">{t('app.pilotage.termine')}</Text>}
          {ouverte ? <BoutonEnvoi titre={t('app.pilotage.terminer')} onPress={terminer} envoi={envoi} classe="mx-4 mt-3" /> : null}
          {phrase ? <Text className="px-4 pt-2 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{phrase}</Text> : null}
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
