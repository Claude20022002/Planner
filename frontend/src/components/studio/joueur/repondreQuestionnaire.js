/**
 * Répondre à un questionnaire non noté (QJE-14c), sans écran : une page par section du chemin, ce qui
 * manque sur une page, ce qui part à l'envoi. Le serveur refait tout sur la copie figée.
 */
import { calculerChemin, ecarterHorsChemin, obligatoiresManquants } from '../../../../../shared/quiz/studio/sections.js';
import { verifierReponse } from '../../../../../shared/quiz/studio/reponsesQuestionnaire.js';

const cheminDe = ({ sections, questions }, reponses) => calculerChemin({ sections: sections ?? [], questions, reponses });

/** Pages visitées, dans l'ordre. Sans section, une seule page. Les questions sautées n'y sont pas. */
export const pagesDuChemin = (questionnaire, reponses) => {
  const { chemin, sections } = cheminDe(questionnaire, reponses);
  const parId = new Map(questionnaire.questions.map((q) => [q.id_question, q]));
  const visitees = chemin.map((id) => parId.get(id));
  if (!sections.length) return [{ cle: 'tout', section: null, questions: visitees }];
  return sections.map((id) => ({
    cle: `section-${id}`,
    section: questionnaire.sections.find((s) => s.id_section === id),
    questions: visitees.filter((q) => q.id_section === id),
  }));
};

export const avecReponse = (reponses, idQuestion, valeur) => {
  const suivantes = { ...reponses };
  if (valeur === undefined || valeur === null || valeur === '') delete suivantes[idQuestion];
  else suivantes[idQuestion] = valeur;
  return suivantes;
};

const illisible = (question, valeur) => {
  try {
    verifierReponse(question, valeur);
    return false;
  } catch {
    return true;
  }
};

/** Erreurs d'une page : { [id_question]: 'invalide' | 'obligatoire' }. */
export const erreursDePage = (page, reponses) => {
  const manquants = new Set(obligatoiresManquants({ questions: page.questions, chemin: page.questions.map((q) => q.id_question), reponses }));
  return Object.fromEntries(
    page.questions
      .map((q) => [q.id_question, illisible(q, reponses[q.id_question]) ? 'invalide' : manquants.has(q.id_question) ? 'obligatoire' : null])
      .filter(([, erreur]) => erreur)
  );
};

/** Réponses à envoyer : celles du chemin. Une réponse d'une section quittée reste à l'écran, sans partir. */
export const reponsesAEnvoyer = (questionnaire, reponses) => ecarterHorsChemin(reponses, cheminDe(questionnaire, reponses).dehors);

/** Rang de la page qui contient l'une de ces questions, ou -1. */
export const pageDesQuestions = (pages, ids) => pages.findIndex((page) => page.questions.some((q) => ids.includes(q.id_question)));
