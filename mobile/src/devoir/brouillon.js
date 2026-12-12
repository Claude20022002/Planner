// Rôle : réponses commencées d'un devoir, gardées sur le téléphone jusqu'au rendu (G5-7). Rangées avec les copies hors ligne : la déconnexion les efface.
import { ecrireCache, lireCache, oublierCache } from '../cache';

const cle = (id) => `devoir-brouillon-${id}`;

/** Un devoir corrigé par l'enseignant entre-temps ne reçoit pas les réponses d'une autre version */
const empreinte = (questions) => JSON.stringify((questions ?? []).map((q) => [q.type, q.question, q.choix ?? null]));

export const garderBrouillon = (id, questions, reponses) => ecrireCache(cle(id), { empreinte: empreinte(questions), reponses });

export const oublierBrouillon = (id) => oublierCache(cle(id));

/** Les réponses gardées, ou null : aucune, ou un devoir changé depuis */
export const lireBrouillon = async (id, questions) => {
  const garde = (await lireCache(cle(id)))?.donnees;
  const valable = garde?.empreinte === empreinte(questions) && Array.isArray(garde.reponses) && garde.reponses.length === (questions ?? []).length;
  return valable ? garde.reponses : null;
};
