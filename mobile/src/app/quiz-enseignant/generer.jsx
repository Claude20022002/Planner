// Rôle : brouillon d'un quiz par l'IA du serveur (MOB-23 lot 5) : source (sujet, support d'une classe, fichier), nombre, difficulté, attente, puis la relecture.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { lireIa } from '../../enseignant/quiz/api';
import ChoixSource from '../../enseignant/quiz/ChoixSource';
import { compte } from '../../enseignant/quiz/compte';
import { classeSuivie } from '../../enseignant/quiz/donner';
import { AttenteArretee, DIFFICULTES, NOMBRE_DEFAUT, SUJET, attendreGeneration, disponibilite, lancerSurSujet } from '../../enseignant/quiz/generation';
import { lancerSurFichier, lancerSurSupport } from '../../enseignant/quiz/sourcesFichier';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import ListeChoix from '../../formulaire/ListeChoix';
import { useCopieTemporaire } from '../../fichiers/copies';
import { phraseRefus } from '../../refus/phrase';
import { useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

const NOMBRES = [5, 10, 15, 20];

/** Pourquoi « Générer » ne peut pas servir encore : sujet trop court, ou support ou fichier pas choisi. */
const raisonDe = ({ source, cible, longueur }, t) => {
  if (source === 'sujet') return longueur < SUJET.min ? t('app.quizProf.ia.sujetInvalide') : '';
  return cible ? '' : t(`app.quizProf.ia.manque.${source}`);
};

function ChampSource({ source, setSource, setCible, attente, sujet, setSujet, t }) {
  return (
    <>
      <ChoixSource source={source} onSource={setSource} onCible={setCible} desactive={attente} />
      {source === 'sujet' ? <ChampTexte libelle={t('app.quizProf.ia.sujet')} aide={t('app.quizProf.ia.sujetAide')} value={sujet} onChangeText={setSujet} maxLength={SUJET.max} multiline editable={!attente} /> : null}
    </>
  );
}

export default function GenererQuiz() {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const router = useRouter();
  const { groupe } = useLocalSearchParams();
  const [dispo, setDispo] = useState(null);
  const [lecture, setLecture] = useState(null);
  const [source, setSource] = useState('sujet');
  const [cible, setCible] = useState(null);
  const pendantEnvoi = useCopieTemporaire(cible?.fichier?.uri);
  const [sujet, setSujet] = useState('');
  const [nombre, setNombre] = useState(String(NOMBRE_DEFAUT));
  const [difficulte, setDifficulte] = useState('application');
  const [attente, setAttente] = useState(false);
  const [message, setMessage] = useState('');
  const arret = useRef(null);

  const charger = useCallback(() => {
    setLecture(null);
    lireIa().then((ia) => setDispo(disponibilite(ia)), (e) => setLecture(classerLecture(e)));
  }, []);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));
  // Quitter l'écran arrête l'attente ; la génération continue sur le serveur
  useEffect(() => () => arret.current?.abort(), []);

  const lancer = async () => {
    setMessage('');
    setAttente(true);
    arret.current = new AbortController();
    try {
      const reglages = { nombre: Number(nombre), difficulte, langue: i18n.language };
      const { id_questionnaire: idQuiz } =
        source === 'support' ? await lancerSurSupport(cible.support, reglages) : source === 'fichier' ? await pendantEnvoi(() => lancerSurFichier(cible.fichier, reglages)) : await lancerSurSujet({ sujet, ...reglages });
      await attendreGeneration(idQuiz, { signal: arret.current.signal });
      router.replace({ pathname: '/quiz-enseignant/[id]', params: { id: String(idQuiz), ...classeSuivie(groupe) } });
    } catch (e) {
      if (e instanceof AttenteArretee) {
        if (e.raison === 'delai') setMessage(t('app.quizProf.ia.delai'));
        return;
      }
      setMessage(e?.code === 'SUJET_INVALIDE' ? t('app.quizProf.ia.sujetInvalide') : phraseRefus(t, e, 'app.quizProf.ia.echec'));
    } finally {
      setAttente(false);
    }
  };

  const nombres = NOMBRES.filter((n) => n <= (dispo?.nombreMax ?? NOMBRE_DEFAUT));
  const longueur = sujet.trim().length;
  return (
    <Ecran titre={t('app.quizProf.ia.titre')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => router.back()} />}>
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.quizProf.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} /> : null}
      {dispo && !dispo.possible ? <Text className="px-4 pt-4 font-texte text-base text-lettre">{t(`app.quizProf.ia.${dispo.raison}`)}</Text> : null}
      {dispo?.possible ? (
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="gap-4 px-4 py-4">
            <ChampSource source={source} setSource={setSource} setCible={setCible} attente={attente} sujet={sujet} setSujet={setSujet} t={t} />
            <ListeChoix libelle={t('app.quizProf.ia.nombre')} options={nombres.map((n) => ({ id: String(n), nom: String(n) }))} valeur={nombre} onChoisir={setNombre} />
            <Choix libelle={t('app.quizProf.ia.difficulte')} options={DIFFICULTES.map((d) => ({ id: d, nom: t(`app.quizProf.ia.difficultes.${d}`) }))} valeur={difficulte} onChoisir={setDifficulte} />
            <Text className="font-texte text-sm text-lettre-attenuee">{compte(t, 'app.quizProf.ia.restantes', dispo.restantes)}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.ia.rappel')}</Text>
            <BoutonEnvoi titre={t('app.quizProf.ia.lancer')} onPress={lancer} envoi={attente} raison={raisonDe({ source, cible, longueur }, t)} />
            {attente ? (
              <View className="flex-row items-center gap-3" accessibilityLiveRegion="polite">
                <ActivityIndicator color={couleurs.accent} />
                <Text className="flex-1 font-texte text-sm text-lettre">{t('app.quizProf.ia.attente')}</Text>
              </View>
            ) : null}
            {message ? <Text className="font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{message}</Text> : null}
          </View>
        </ScrollView>
      ) : null}
    </Ecran>
  );
}
