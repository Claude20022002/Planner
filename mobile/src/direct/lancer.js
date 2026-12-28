// Rôle : lancer un quiz du Studio en direct et donner le chemin du pilotage avec le code (MOB-23, lot 1) ; piloter une partie de jeu lancée depuis un ordinateur (MOB-25, lot A).
import { planner } from '../api/client';
import { origine } from '../config';

export const lienQrQuiz = (code) => `${origine()}/quiz/code/${code}`;
export const lienQrJeu = (code) => `${origine()}/jeux/session/${code}`;

export const lancerQuiz = async ({ idQuestionnaire, idGroupe }) => {
  const vue = await planner('/quiz-direct', { method: 'POST', body: { id_questionnaire: idQuestionnaire, id_groupe: idGroupe } });
  return { chemin: `/direct/quiz/${vue.id_session}`, code: vue.code };
};

/** `suivi` : avec la répartition des réponses avant la correction, pour le téléphone du prof seulement (MOB-25, lot B) */
export const vueQuizDirect = (id, { suivi = false } = {}) => planner(`/quiz-direct/${id}${suivi ? '?suivi=1' : ''}`);
export const agirQuizDirect = (id, action) => planner(`/quiz-direct/${id}/${action}`, { method: 'POST' });
export const vueJeuDirect = (id) => planner(`/sessions-jeu/${id}`);
export const terminerJeu = (id) => planner(`/sessions-jeu/${id}/terminer`, { method: 'POST' });
