// Rôle : scan du QR affiché par l'enseignant (appel, quiz, jeu) ; seule porte de l'étudiant vers ces activités.
import { useEffect, useRef, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CameraView, useCameraPermissions } from 'expo-camera';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import X from 'lucide-react-native/icons/x';
import Ecran from '../board/Ecran';
import { planner } from '../api/client';
import { chargerPartiesQuiz, rejoindreQuizStudio, rejoindreSessionJeu } from '../api/donnees';
import { sourceClassQuiz } from '../quiz/classQuiz';
import { ecranDuQuiz } from '../quiz/direct';
import { origineDe, partieDuPin, pinScanne } from '../quiz/scan';
import { codeSessionScanne, ecranDeSession } from '../jeux/session';
import { cheminQuiz, codeQuizScanne } from '../quiz/studio';
import { ouvrirSurLeWeb } from '../espaces/ouvrir';
import { ouvrirPartie as ouvrirLaPartie } from '../quiz/ouvrir';
import { deA } from '../quand';
import { phraseRefus } from '../refus/phrase';
import { proposerChangement } from '../telephone/etat';
import { QUIZ_DANS_L_APPLICATION } from '../../../shared/fonctions.js';
import { ressembleAPartie } from '../../../shared/classQuiz.js';
import { couleurs as jetons } from '../../../shared/charte/index.js';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import Icone from '../ui/Icone';
import { Squelette } from '../ui/Squelette';

/**
 * Scan du QR affiché par l'enseignant. Appel (I1) : la présence est enregistrée aussitôt. Quiz du
 * Studio : en direct, l'écran natif du joueur (quiz-direct/[id].jsx, SC-1c) ; sinon il s'ouvre sur
 * le site, déjà connecté (quiz/studio.js). Partie ClassQuiz : elle s'ouvre si
 * elle est lancée dans l'une de mes séances (quiz/scan.js, quiz/ouvrir.js). Jeu lancé en classe :
 * jeux/session.js. C'est la seule porte de l'étudiant vers les quiz et les jeux (R-10). Un seul
 * envoi par code lu ; en cas d'erreur (code expiré, autre groupe), l'étudiant peut scanner de nouveau.
 */
export default function Scanner() {
  const { couleurs } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [permission, demanderPermission] = useCameraPermissions();
  const [resultat, setResultat] = useState(null); // { ok, texte, detail }
  const enCours = useRef(false);
  // Partie trouvée : la caméra ne doit plus rien lire pendant l'ouverture de l'écran du quiz
  const partieOuverte = useRef(false);
  // Origine du service de quiz (promesse), pour reconnaître un QR de partie ; null sans quiz installé
  const origineQuiz = useRef(null);

  useEffect(() => {
    // Source commune (lot ME-0c) : éteint pour l'école, ou configuration illisible, l'origine est nulle
    origineQuiz.current = sourceClassQuiz.lire().then((c) => (c.actif ? origineDe(c.url) : null));
  }, []);

  // Vue navigateur ouverte : le scanner se ferme derrière elle (au retour, l'étudiant retrouve l'application)
  const fermerDerriere = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const ouvrirPartie = async (pin, origine) => {
    const partie = partieDuPin(await chargerPartiesQuiz(), pin, origine);
    if (!partie) {
      setResultat({ ok: false, texte: t('app.appel.partieAbsente') });
      return;
    }
    partieOuverte.current = true;
    await ouvrirLaPartie({ router, partie, couleurs, remplacer: true });
    if (QUIZ_DANS_L_APPLICATION) return;
    fermerDerriere();
  };

  const lu = async ({ data }) => {
    if (enCours.current || resultat || partieOuverte.current) return;
    enCours.current = true;
    try {
      // Session de jeu lancée par l'enseignant : rejoindre, puis le jeu ou le tableau de la classe
      const codeSession = codeSessionScanne(data);
      if (codeSession) {
        const ecranJeu = ecranDeSession(await rejoindreSessionJeu(codeSession));
        if (!ecranJeu) {
          setResultat({ ok: false, texte: t('app.sessionJeu.erreur') });
          return;
        }
        partieOuverte.current = true;
        router.replace(ecranJeu);
        return;
      }
      // Quiz du Studio : en direct, l'écran de l'application (SC-1c) ; sinon le site l'ouvre (code
      // inconnu ou expiré, il le dit lui-même)
      const codeQuiz = codeQuizScanne(data);
      if (codeQuiz) {
        partieOuverte.current = true;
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
      // QR d'une partie alors que le service de quiz est éteint pour l'école : rien ne s'ouvre (C-6)
      if (!origine && ressembleAPartie(data)) {
        setResultat({ ok: false, texte: t('app.jeux.quizFerme') });
        return;
      }
      const r = await planner('/presences/scanner', { method: 'POST', body: { code: data } });
      const s = r.seance;
      setResultat({ ok: true, texte: t(r.deja ? 'app.appel.deja' : 'app.appel.ok'), detail: [s.cours, deA(s.heure_debut, s.heure_fin, i18n.language, { majuscule: true }), s.salle].filter(Boolean) });
    } catch (e) {
      setResultat({ ok: false, texte: phraseRefus(t, e, 'app.appel.erreur'), changement: proposerChangement(e) });
    } finally {
      enCours.current = false;
    }
  };

  const fermer = (
    <BoutonEntete icone={X} libelle={t('app.commun.fermer')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );

  let contenu;
  if (!permission) {
    contenu = (
      <View className="px-4 pt-6" accessible accessibilityRole="progressbar" accessibilityLabel={t('app.commun.chargement')}>
        <Squelette className="h-16 w-full" />
      </View>
    );
  } else if (!permission.granted) {
    contenu = (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <Text className="text-center font-texte text-base leading-6 text-lettre-attenuee">{t('app.appel.permission')}</Text>
        <Appui onPress={() => (permission.canAskAgain ? demanderPermission() : Linking.openSettings())} accessibilityRole="button" className="min-h-12 justify-center rounded-pilule bg-accent px-4">
          <Text className="font-demi text-base text-sur-accent">{t(permission.canAskAgain ? 'app.appel.autoriser' : 'app.appel.reglages')}</Text>
        </Appui>
      </View>
    );
  } else if (resultat) {
    contenu = (
      <View className="flex-1 items-center justify-center gap-3 px-6" accessibilityLiveRegion="polite">
        <Icone de={resultat.ok ? CircleCheck : CircleAlert} taille={72} couleur={resultat.ok ? couleurs.enCours : couleurs.annule} />
        <Text className="text-center font-demi text-lg text-lettre">{resultat.texte}</Text>
        {Array.isArray(resultat.detail) ? resultat.detail.map((ligne) => (
          <Text key={ligne} className="text-center font-texte text-base leading-6 text-lettre-attenuee">{ligne}</Text>
        )) : null}
        <Appui
          onPress={() => (resultat.ok ? (router.canGoBack() ? router.back() : router.replace('/')) : setResultat(null))}
          accessibilityRole="button"
          className="min-h-12 justify-center rounded-pilule bg-accent px-4"
        >
          <Text className="font-demi text-base text-sur-accent">{t(resultat.ok ? 'app.commun.fermer' : 'app.appel.recommencer')}</Text>
        </Appui>
        {resultat.changement ? (
          <Appui onPress={() => router.replace('/telephone')} accessibilityRole="button" className="min-h-12 justify-center px-3">
            <Text className="font-demi text-base text-accent">{t('app.appel.changeTelephone')}</Text>
          </Appui>
        ) : null}
      </View>
    );
  } else {
    contenu = (
      <View className="flex-1">
        <CameraView style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={lu} />
        <View pointerEvents="none" className="absolute h-60 w-60 self-center rounded-carte border-2" style={{ top: '22%', borderColor: jetons.blanc }} />
        <View pointerEvents="none" className="absolute bottom-12 start-4 end-4 rounded-petit bg-cellule px-4 py-3">
          <Text className="text-center font-texte text-base text-lettre">{t('app.appel.consigne')}</Text>
        </View>
      </View>
    );
  }

  return (
    <Ecran titre={t('app.appel.titre')} retour={fermer} espaces={false}>
      {contenu}
    </Ecran>
  );
}
