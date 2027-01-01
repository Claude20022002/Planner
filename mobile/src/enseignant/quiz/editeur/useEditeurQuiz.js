// Rôle : l'état de l'éditeur d'un quiz (MOB-25, lot B) : le quiz lu, la seule carte ouverte, son enregistrement quand on la quitte, et les actions sur les questions.
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { phraseRefus } from '../../../refus/phrase';
import { annoncer } from '../../../ui/annoncer';
import { classerLecture } from '../../../ui/EtatLecture';
import { ajouterQuestion, dupliquerQuestion, lireIa, lireQuiz, marquerRelue, modifierQuestion, modifierQuiz, ordonnerQuestions, regenererQuestion, supprimerQuestion } from '../api';
import { disponibilite } from '../generation';
import { decrireMedia } from '../medias';
import { brouillonVide, depuisQuestion, estModifie, verifier, versQuestion } from '../question';
import useMedias from './useMedias';

const idsDe = (questions) => questions.map((q) => q.id_question);

/** L'ordre des identifiants quand `id` avance d'un cran (`sens` : -1 ou 1) ; null au bout de la liste. */
export const ordreDeplace = (ids, id, sens) => {
  const de = ids.indexOf(id);
  const vers = de + sens;
  if (de < 0 || vers < 0 || vers >= ids.length) return null;
  const suivant = [...ids];
  [suivant[de], suivant[vers]] = [suivant[vers], suivant[de]];
  return suivant;
};

/**
 * `carte` : null, ou `{ cle, origine, initial, b }` (`cle` : l'id de la question, ou « nouvelle »).
 * `quitter()` enregistre la carte ouverte si elle a changé et dit si elle a pu se fermer : tout ce qui
 * mène ailleurs l'attend. Une carte neuve jamais touchée disparaît sans message.
 */
export default function useEditeurQuiz(id) {
  const { t } = useTranslation();
  const [quiz, setQuiz] = useState(null);
  const [iaPossible, setIaPossible] = useState(false);
  const [lecture, setLecture] = useState(null);
  const [carte, setCarte] = useState(null);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [occupe, setOccupe] = useState(null);
  const [refus, setRefus] = useState('');
  // La carte telle qu'elle est maintenant : un enregistrement lancé en sortant ne lit pas un ancien rendu
  const courante = useRef(null);
  const depart = useRef(null);
  // Une image part : la carte l'attend, sinon elle s'enregistrerait sans elle
  const imagePart = useRef(false);
  const questions = quiz?.questions ?? [];
  const [medias, connaitre] = useMedias(questions);

  const poser = useCallback((suivante) => {
    courante.current = suivante;
    setCarte(suivante);
    setErreur('');
  }, []);

  const charger = useCallback(() => {
    setLecture(null);
    return Promise.all([lireQuiz(id), lireIa().catch(() => null)])
      .then(([q, ia]) => {
        setQuiz(q);
        setIaPossible(disponibilite(ia).possible);
      })
      .catch((e) => setLecture(classerLecture(e)));
  }, [id]);

  const ranger = (q) => setQuiz((avant) => {
    if (!avant) return avant;
    const connue = avant.questions.some((x) => x.id_question === q.id_question);
    return { ...avant, questions: connue ? avant.questions.map((x) => (x.id_question === q.id_question ? q : x)) : [...avant.questions, q] };
  });

  const enregistrer = async ({ b, origine }) => {
    setEnvoi(true);
    try {
      const corps = versQuestion(b, origine);
      const decrit = b.id_media && b.description_media !== undefined && b.description_media.trim() !== (medias[b.id_media]?.description ?? '');
      if (decrit) connaitre(await decrireMedia(b.id_media, b.description_media.trim()));
      ranger(await (origine ? modifierQuestion(origine.id_question, corps) : ajouterQuestion(id, corps)));
      poser(null);
      return true;
    } catch (e) {
      const phrase = phraseRefus(t, e, 'app.quizProf.carteEchec');
      setErreur(phrase);
      return false;
    } finally {
      setEnvoi(false);
      depart.current = null;
    }
  };

  const quitter = () => {
    const c = courante.current;
    if (!c) return Promise.resolve(true);
    if (depart.current) return depart.current;
    if (imagePart.current) {
      setErreur(t('app.quizProf.media.enCours'));
      return Promise.resolve(false);
    }
    if (!estModifie(c.b, c.initial)) {
      poser(null);
      return Promise.resolve(true);
    }
    const controle = verifier(c.b, c.origine);
    if (!controle.ok) {
      setErreur(controle.motif ? t(`app.quizProf.motifs.${controle.motif}`) : controle.raison);
      return Promise.resolve(false);
    }
    depart.current = enregistrer(c);
    return depart.current;
  };

  const ouvrir = async (q) => {
    if (!(await quitter())) return;
    const initial = depuisQuestion(q);
    poser({ cle: q.id_question, origine: q, initial, b: initial });
  };

  const nouvelle = async (type) => {
    if (!(await quitter())) return false;
    const initial = brouillonVide(type);
    poser({ cle: 'nouvelle', origine: null, initial, b: initial });
    return true;
  };

  /** Une action sur une question, l'une après l'autre ; un refus s'affiche en haut de la liste. */
  const agir = async (idQuestion, action, dit) => {
    if (occupe) return;
    if (!(await quitter())) return;
    setRefus('');
    setOccupe(idQuestion);
    try {
      await action();
      if (dit) annoncer(dit);
    } catch (e) {
      setRefus(phraseRefus(t, e, 'app.quizProf.actionEchec'));
    } finally {
      setOccupe(null);
    }
  };

  const deplacer = (q, sens) => {
    const ids = ordreDeplace(idsDe(questions), q.id_question, sens);
    if (!ids) return Promise.resolve();
    return agir(q.id_question, async () => setQuiz(await ordonnerQuestions(id, ids)), t('app.quizProf.deplacee', { n: ids.indexOf(q.id_question) + 1 }));
  };

  // La copie arrive à la fin : elle se range juste après l'original, comme dans Google Forms
  const dupliquer = (q) => agir(q.id_question, async () => {
    const copie = await dupliquerQuestion(q.id_question);
    ranger(copie);
    const ids = idsDe(questions);
    ids.splice(ids.indexOf(q.id_question) + 1, 0, copie.id_question);
    setQuiz(await ordonnerQuestions(id, ids));
  }, t('app.quizProf.dupliquee'));

  const supprimer = (q) => {
    // La carte supprimée ne s'enregistre pas en se fermant
    if (courante.current?.cle === q.id_question) poser(null);
    return agir(q.id_question, async () => {
      await supprimerQuestion(q.id_question);
      setQuiz((avant) => ({ ...avant, questions: avant.questions.filter((x) => x.id_question !== q.id_question) }));
    });
  };

  const relue = (q) => agir(q.id_question, async () => ranger(await marquerRelue(q.id_question)));
  const regenerer = (q) => agir(q.id_question, async () => { await regenererQuestion(q.id_question); await charger(); });

  /** Titre, description ou réglages. Rend vrai si Planner les a gardés. */
  const modifier = async (champs) => {
    setRefus('');
    try {
      setQuiz(await modifierQuiz(id, champs));
      return true;
    } catch (e) {
      setRefus(phraseRefus(t, e, 'app.quizProf.actionEchec'));
      return false;
    }
  };

  return {
    quiz, questions, iaPossible, lecture, charger, refus, occupe,
    carte, erreur, envoi, ouvrir, nouvelle, quitter,
    medias, connaitre,
    // Une fonction reçoit le brouillon du moment : une image arrive après ce qui s'est écrit pendant son envoi
    ecrire: (b) => courante.current && poser({ ...courante.current, b: typeof b === 'function' ? b(courante.current.b) : b }),
    attendreImage: (part) => {
      imagePart.current = part;
      // Arrivée ou refusée, l'image ne se fait plus attendre
      if (!part) setErreur((e) => (e === t('app.quizProf.media.enCours') ? '' : e));
    },
    abandonner: () => poser(null),
    deplacer, dupliquer, supprimer, relue, regenerer, modifier,
  };
}
