/**
 * Aperçu local de l'éditeur (QJE-14b) : chemin, réponses simulées, envoi.
 * Aucun appel réseau : le calcul de chemin partagé suffit.
 */
import { calculerChemin, ecarterHorsChemin, obligatoiresManquants } from '../../../../../shared/quiz/studio/sections.js';

const parOrdre = (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || (a.id_question ?? 0) - (b.id_question ?? 0);

export const questionsTriees = (questions = []) => [...questions].sort(parOrdre);

/** Quiz noté : toutes les questions dans l'ordre. Questionnaire : chemin selon les réponses. */
export const projectionApercu = ({ nature = 'quiz', sections = [], questions = [], reponses = {} } = {}) => {
  const qs = questionsTriees(questions);
  if (nature !== 'questionnaire' || !(sections ?? []).length) {
    return { chemin: qs.map((q) => q.id_question), dehors: [], sections: (sections ?? []).map((s) => s.id_section) };
  }
  return calculerChemin({ sections, questions: qs, reponses });
};

export const etatInitialApercu = () => ({ reponses: {}, index: 0, envoye: false, manquants: [] });

const cle = (id) => String(id);

/** Enregistre une réponse, recalcule le chemin et retire celles sorties du chemin. */
export const repondreApercu = (etat, idQuestion, valeur, contexte) => {
  const brutes = { ...etat.reponses };
  if (valeur === undefined || valeur === null || valeur === '') delete brutes[cle(idQuestion)];
  else brutes[cle(idQuestion)] = valeur;
  const proj = projectionApercu({ ...contexte, reponses: brutes });
  const reponses = ecarterHorsChemin(brutes, proj.dehors);
  const encore = proj.chemin.findIndex((id) => String(id) === cle(idQuestion));
  const index = encore >= 0 ? encore : Math.min(etat.index, Math.max(0, proj.chemin.length - 1));
  return { ...etat, reponses, index, envoye: false, manquants: [] };
};

export const allerApercu = (etat, delta, projection) => {
  const max = Math.max(0, (projection?.chemin?.length ?? 1) - 1);
  return { ...etat, index: Math.max(0, Math.min(max, etat.index + delta)), manquants: [] };
};

/** Envoi local : les obligatoires du chemin seulement. Aucune copie n'est créée. */
export const envoyerApercu = (etat, contexte) => {
  const proj = projectionApercu({ ...contexte, reponses: etat.reponses });
  const manquants =
    contexte.nature === 'questionnaire' ? obligatoiresManquants({ questions: contexte.questions, chemin: proj.chemin, reponses: etat.reponses }) : [];
  if (manquants.length) return { ...etat, manquants, envoye: false };
  return { ...etat, manquants: [], envoye: true };
};

export const questionDuChemin = (projection, questions, index) => {
  const id = projection?.chemin?.[index];
  if (id == null) return null;
  return questionsTriees(questions).find((q) => String(q.id_question) === String(id)) ?? null;
};

export const sectionDeQuestion = (question, sections = []) => (sections ?? []).find((s) => s.id_section === question?.id_section) ?? null;
