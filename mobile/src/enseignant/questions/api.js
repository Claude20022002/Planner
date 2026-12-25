// Rôle : appels des questions de la classe propres à l'enseignant (MOB-16, lot 4) : ses droits sur la classe et la publication d'une réponse.
// Les lectures communes (liste, fil) restent dans api/donnees.js et questions/api.js.
import { planner } from '../../api/client';

const enc = encodeURIComponent;
const classe = (idCours, idGroupe) => `/questions-classe/classes/${enc(idCours)}/${enc(idGroupe)}`;

/** { peut_publier, peut_repondre } ; 403 ou 404 si les questions ne sont pas ouvertes à ce compte pour cette classe. */
export const lireDroitsQuestions = (idCours, idGroupe) => planner(classe(idCours, idGroupe));

/** Publie la réponse : la même `reference_demande` à chaque essai rend le même reçu, sans doublon (ecriture.js côté serveur). */
export const publierReponse = (idCours, idGroupe, idQuestion, { texte, reference_demande }) =>
  planner(`${classe(idCours, idGroupe)}/fils/${enc(idQuestion)}/reponse`, { method: 'POST', body: { texte, reference_demande } });

/** Après un refus ou une réponse perdue, la phrase à montrer (clé de `app.questionsClasse`). */
export const cleRefusReponse = (erreur) => {
  const statut = Number(erreur?.statut ?? erreur?.status);
  if (statut === 409 && erreur?.code === 'QUESTION_DEJA_REPONDUE') return 'dejaRepondue';
  return 'nonConfirmee';
};
