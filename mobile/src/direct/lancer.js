// Rôle : lancer un quiz du Studio ou un jeu, et donner le chemin du pilotage avec le code (MOB-23, lot 1).
import { planner } from '../api/client';
import { origine } from '../config';

export const lienQrQuiz = (code) => `${origine()}/quiz/code/${code}`;
export const lienQrJeu = (code) => `${origine()}/jeux/session/${code}`;

export const chargerQuizStudio = () => planner('/studio-quiz/questionnaires');

export const chargerJeux = () => planner('/jeux');

export const lancerQuiz = async ({ idQuestionnaire, idGroupe }) => {
  const vue = await planner('/quiz-direct', { method: 'POST', body: { id_questionnaire: idQuestionnaire, id_groupe: idGroupe } });
  return { chemin: `/direct/quiz/${vue.id_session}`, code: vue.code };
};

export const lancerJeu = async ({ codeJeu, idCours, mode }) => {
  const vue = await planner('/sessions-jeu', { method: 'POST', body: { code_jeu: codeJeu, id_cours: idCours, mode } });
  return { chemin: `/direct/jeu/${vue.id_session_jeu}`, code: vue.code };
};

export const vueQuizDirect = (id) => planner(`/quiz-direct/${id}`);
export const agirQuizDirect = (id, action) => planner(`/quiz-direct/${id}/${action}`, { method: 'POST' });
export const vueJeuDirect = (id) => planner(`/sessions-jeu/${id}`);
export const terminerJeu = (id) => planner(`/sessions-jeu/${id}/terminer`, { method: 'POST' });
