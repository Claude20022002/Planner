// Rôle : ouvre la partie de quiz citée par une alerte, ou dit qu'elle est terminée.
import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import Ecran from '../../board/Ecran';
import { chargerPartiesQuiz } from '../../api/donnees';
import { ouvrirPartie } from '../../quiz/ouvrir';
import QuizFerme from '../../quiz/QuizFerme';
import useClassQuiz from '../../hooks/useClassQuiz';
import { QUIZ_DANS_L_APPLICATION } from '../../../../shared/fonctions.js';
import { useTheme } from '../../theme';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';

export default function PartieDepuisAlerte() {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const { id } = useLocalSearchParams();
  const [lecture, setLecture] = useState(null);
  const [essai, setEssai] = useState(0);
  const ouverte = useRef(false);
  const { pret, actif } = useClassQuiz();

  useEffect(() => {
    if (!pret || !actif || ouverte.current) return;
    ouverte.current = true;
    chargerPartiesQuiz()
      .then(async (parties) => {
        const partie = parties.find((p) => String(p.id) === String(id));
        if (!partie) return setLecture('introuvable');
        await ouvrirPartie({ router, partie, couleurs, remplacer: true });
        if (!QUIZ_DANS_L_APPLICATION) router.replace('/');
        return undefined;
      })
      .catch((erreur) => setLecture(classerLecture(erreur)));
  }, [id, router, couleurs, pret, actif, essai]);

  const fermer = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  return (
    <Ecran titre={t('app.jeux.enCours')} retour={fermer} espaces={false}>
      {pret && !actif ? (
        <QuizFerme />
      ) : lecture ? (
        <EtatLecture
          etat={lecture === 'introuvable' ? 'introuvable' : lecture}
          phrase={t(lecture === 'introuvable' ? 'app.jeux.partieTerminee' : lecture === 'horsLigne' ? 'app.jeux.partieHorsLigne' : 'app.jeux.partieErreur')}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={() => { ouverte.current = false; setLecture(null); setEssai((n) => n + 1); }}
          action={lecture === 'introuvable' ? { libelle: t('app.activites.titre'), onPress: () => router.replace('/jeux') } : undefined}
        />
      ) : (
        <EtatLecture etat="chargement" nombreSquelette={1} libelleChargement={t('app.commun.chargement')} />
      )}
    </Ecran>
  );
}
