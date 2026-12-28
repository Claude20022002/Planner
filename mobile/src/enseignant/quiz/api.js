// Rôle : appels du Studio quiz pour l'enseignant (MOB-16 lot 6, MOB-23 lot 5) : ses quiz, leurs questions, les passations et leurs résultats.
import { planner } from '../../api/client';

const STUDIO = '/studio-quiz';

/** Ses quiz notés, hors archives : les questionnaires à plusieurs questions restent au site (avenant, Q2). */
export const listerQuiz = async () => {
  const liste = await planner(`${STUDIO}/questionnaires`);
  return (Array.isArray(liste) ? liste : []).filter((q) => (q.nature ?? 'quiz') === 'quiz' && !q.archive);
};

export const lireQuiz = (id) => planner(`${STUDIO}/questionnaires/${id}`);

export const creerQuiz = (titre) => planner(`${STUDIO}/questionnaires`, { method: 'POST', body: { titre: String(titre ?? '').trim() } });

export const ajouterQuestion = (idQuiz, question) => planner(`${STUDIO}/questionnaires/${idQuiz}/questions`, { method: 'POST', body: question });

/** Modifier une question la tient pour relue (le serveur remet « à relire » à faux). */
export const modifierQuestion = (idQuestion, question) => planner(`${STUDIO}/questions/${idQuestion}`, { method: 'PUT', body: question });

export const marquerRelue = (idQuestion) => planner(`${STUDIO}/questions/${idQuestion}/relue`, { method: 'POST' });

export const dupliquerQuestion = (idQuestion) => planner(`${STUDIO}/questions/${idQuestion}/dupliquer`, { method: 'POST' });

/** `ids` : toutes les questions du quiz, dans le nouvel ordre. Rend le quiz complet. */
export const ordonnerQuestions = (idQuiz, ids) => planner(`${STUDIO}/questionnaires/${idQuiz}/ordre`, { method: 'PUT', body: { ids } });

/** `champs` : titre, description ou reglages ; un réglage absent garde sa valeur. Rend le quiz complet. */
export const modifierQuiz = (idQuiz, champs) => planner(`${STUDIO}/questionnaires/${idQuiz}`, { method: 'PUT', body: champs });

export const supprimerQuestion = (idQuestion) => planner(`${STUDIO}/questions/${idQuestion}`, { method: 'DELETE' });

/** Une autre question du même type, tirée de la même source (quota d'IA du serveur). */
export const regenererQuestion = (idQuestion) => planner(`${STUDIO}/questions/${idQuestion}/regenerer`, { method: 'POST' });

export const listerPassations = async (idQuiz) => {
  const liste = await planner(`${STUDIO}/sessions${idQuiz ? `?id_questionnaire=${encodeURIComponent(idQuiz)}` : ''}`);
  return Array.isArray(liste) ? liste : [];
};

/** Ouvre une passation pour un groupe ; les réglages restent ceux du quiz (avenant, Q4). */
export const ouvrirPassation = (idQuiz, { idGroupe, fermeture = null }) =>
  planner(`${STUDIO}/questionnaires/${idQuiz}/sessions`, { method: 'POST', body: { id_groupe: idGroupe, ...(fermeture ? { fermeture } : {}) } });

export const fermerPassation = (idSession) => planner(`${STUDIO}/sessions/${idSession}`, { method: 'PUT', body: { statut: 'fermee' } });

export const lireResultats = (idSession) => planner(`${STUDIO}/sessions/${idSession}/resultats`);

/** Ce que l'IA du serveur peut faire et combien d'appels il reste sur 24 heures. */
export const lireIa = () => planner(`${STUDIO}/ia`);
