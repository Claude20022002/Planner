/**
 * Appels de l'écran des questions de classe (COU-04). La liste des fils passe par
 * `chargerFilsQuestions` (api/donnees.js). Pas d'en-tête sur mesure : un nouvel essai avec la même
 * `reference_demande` suffit à éviter un doublon (ecriture.js).
 */
import { planner } from '../api/client';

const enc = encodeURIComponent;
const fils = (idCours, idGroupe) => `/questions-classe/classes/${enc(idCours)}/${enc(idGroupe)}/fils`;

export const chargerFil = (idCours, idGroupe, idQuestion) => planner(`${fils(idCours, idGroupe)}/${enc(idQuestion)}`);

/** Publie une question : { titre, texte, reference_demande } → { id_question } */
export const poserQuestion = (idCours, idGroupe, { titre, texte, reference_demande }) =>
  planner(fils(idCours, idGroupe), { method: 'POST', body: { titre, texte, reference_demande } });

/** Retire sa propre question (réponse 204) */
export const retirerQuestion = (idCours, idGroupe, idQuestion) =>
  planner(`${fils(idCours, idGroupe)}/${enc(idQuestion)}`, { method: 'DELETE' });

/** Signale la question (`cible: 'question'`) ou la réponse (`cible: 'reponse'`) : { transmis: true } */
export const signalerQuestion = (idCours, idGroupe, idQuestion, { cible, motif }) =>
  planner(`${fils(idCours, idGroupe)}/${enc(idQuestion)}/signalements`, { method: 'POST', body: { cible, motif } });

/** Identifiant d'envoi (UUID v4) : gardé pour tous les essais d'une même question */
export const nouvelleReference = () => {
  const crypto = globalThis.crypto;
  if (crypto?.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 3) | 8).toString(16);
  });
};
