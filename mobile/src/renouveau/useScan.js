// Rôle : aiguillage du code lu par le scan du renouveau : appel (présence), quiz du Studio, partie ClassQuiz,
// session de jeu. Il réutilise les fonctions de l'existant sans les réécrire et ne lit pas la caméra : la
// route s'en charge, ce qui rend ce hook testable sans appareil.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { planner } from '../api/client';
import { chargerPartiesQuiz, rejoindreQuizStudio, rejoindreSessionJeu } from '../api/donnees';
import { sourceClassQuiz } from '../quiz/classQuiz';
import { ecranDuQuiz } from '../quiz/direct';
import { ouvrirPartie as ouvrirLaPartie } from '../quiz/ouvrir';
import { origineDe, partieDuPin, pinScanne } from '../quiz/scan';
import { cheminQuiz, codeQuizScanne } from '../quiz/studio';
import { codeSessionScanne, ecranDeSession } from '../jeux/session';
import { ouvrirSurLeWeb } from '../espaces/ouvrir';
import { proposerChangement } from '../telephone/etat';
import { ressembleAPartie } from '../../../shared/classQuiz.js';
import { QUIZ_DANS_L_APPLICATION } from '../../../shared/fonctions.js';
import { useTheme } from './Theme';

/** Vrai si l'échec vient du réseau : le code n'est jamais parti, ce n'est pas un refus du serveur */
export const estHorsLigne = (erreur) => erreur?.code === 'RESEAU' && erreur?.statut === 0;

const detailSeance = (seance) => [seance?.cours, seance ? `${seance.heure_debut}–${seance.heure_fin}` : null, seance?.salle].filter(Boolean);

/**
 * Ce que montre le scan : `resultat` (null tant que rien n'a été lu), `lire` (à donner à la caméra) et
 * `recommencer` (efface le résultat pour relire un code). Un seul envoi par code lu.
 */
export default function useScan() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const [resultat, setResultat] = useState(null);
  // Verrous en référence : l'état du rendu peut être en retard d'un rendu quand la caméra relit un code
  const verrou = useRef({ enCours: false, resultat: null, partieOuverte: false });
  // Origine du service de quiz (promesse), pour reconnaître un QR de partie ; null sans quiz installé
  const origineQuiz = useRef(null);

  useEffect(() => {
    // Source commune (lot ME-0c) : éteint pour l'école, ou configuration illisible, l'origine est nulle
    origineQuiz.current = sourceClassQuiz.lire().then((c) => (c.actif ? origineDe(c.url) : null));
  }, []);

  const montrer = useCallback((valeur) => {
    verrou.current.resultat = valeur;
    setResultat(valeur);
  }, []);

  const recommencer = useCallback(() => montrer(null), [montrer]);

  // Vue navigateur ouverte : le scan se ferme derrière elle (au retour, l'étudiant retrouve l'application)
  const fermerDerriere = useCallback(() => (router.canGoBack() ? router.back() : router.replace('/renouveau')), [router]);

  // Barre du navigateur intégré : les jetons du renouveau, pour qu'elle reste sombre comme l'écran qu'elle recouvre
  const couleurs = useMemo(() => ({ cadre: theme.fondSombre, surCadre: theme.surFondSombre }), [theme]);

  const ouvrirPartie = useCallback(
    async (pin, origine) => {
      const partie = partieDuPin(await chargerPartiesQuiz(), pin, origine);
      if (!partie) {
        montrer({ ok: false, texte: t('renouveau:scan.partieAbsente') });
        return;
      }
      verrou.current.partieOuverte = true;
      await ouvrirLaPartie({ router, partie, couleurs, remplacer: true });
      if (QUIZ_DANS_L_APPLICATION) return;
      fermerDerriere();
    },
    [t, router, couleurs, montrer, fermerDerriere]
  );

  const lire = useCallback(
    async ({ data } = {}) => {
      if (typeof data !== 'string' || !data) return;
      if (verrou.current.enCours || verrou.current.resultat || verrou.current.partieOuverte) return;
      verrou.current.enCours = true;
      try {
        // Session de jeu lancée par l'enseignant : rejoindre, puis le jeu ou le tableau de la classe
        const codeSession = codeSessionScanne(data);
        if (codeSession) {
          const ecranJeu = ecranDeSession(await rejoindreSessionJeu(codeSession));
          if (!ecranJeu) throw new Error(t('app.sessionJeu.erreur'));
          verrou.current.partieOuverte = true;
          router.replace(ecranJeu);
          return;
        }
        // Quiz du Studio : en direct, l'écran de l'application ; sinon le site l'ouvre (code inconnu ou expiré, il le dit)
        const codeQuiz = codeQuizScanne(data);
        if (codeQuiz) {
          verrou.current.partieOuverte = true;
          const ecranDirect = ecranDuQuiz(await rejoindreQuizStudio(codeQuiz).catch(() => null));
          if (ecranDirect) {
            router.replace(ecranDirect);
            return;
          }
          await ouvrirSurLeWeb(cheminQuiz(codeQuiz), couleurs);
          fermerDerriere();
          return;
        }
        const origine = await origineQuiz.current;
        const pin = pinScanne(data, origine);
        if (pin) {
          await ouvrirPartie(pin, origine);
          return;
        }
        // QR d'une partie alors que le service de quiz est éteint pour l'école : rien ne s'ouvre
        if (!origine && ressembleAPartie(data)) {
          montrer({ ok: false, texte: t('app.jeux.quizFerme') });
          return;
        }
        const reponse = await planner('/presences/scanner', { method: 'POST', body: { code: data } });
        montrer({ ok: true, texte: t(reponse?.deja ? 'renouveau:scan.deja' : 'renouveau:scan.ok'), detail: detailSeance(reponse?.seance) });
      } catch (erreur) {
        if (estHorsLigne(erreur)) montrer({ ok: false, horsLigne: true, texte: t('renouveau:scan.horsLigne') });
        else montrer({ ok: false, texte: erreur?.message || t('renouveau:scan.erreur'), changement: proposerChangement(erreur) });
      } finally {
        verrou.current.enCours = false;
      }
    },
    [t, router, couleurs, montrer, ouvrirPartie, fermerDerriere]
  );

  return { resultat, lire, recommencer };
}
