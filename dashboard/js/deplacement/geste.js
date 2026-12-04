/**
 * Autorisation d’un dépôt et d’un forçage (maquette, données fictives).
 */
import { estConsultationSeule } from './consultation.js';

export function seanceDeplacable(seance) {
  return Boolean(seance) && seance.epinglee !== true;
}

/** Faux à 600 px ou moins, et faux si la séance est épinglée ou absente. */
export function depotAutorise(largeurPx, seance) {
  if (estConsultationSeule(largeurPx)) return false;
  return seanceDeplacable(seance);
}

/** Vrai seulement pour une règle stricte réglable, pas pour un refus verrouillé. */
export function forcageOffert(evaluation) {
  return evaluation?.famille === 'reglable';
}
