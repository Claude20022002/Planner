// Rôle : règles de l’échéance d’un devoir, à l’heure de l’école. L’heure par défaut est 23 h 59.
import { instantEcole } from '../../../shared/dates.js';

export const HEURE_PAR_DEFAUT = '23:59';
// Le serveur refuse au-delà de 366 jours ; le téléphone s'arrête à 365 pour ne jamais être refusé de justesse.
const UN_AN_MS = 365 * 24 * 3600 * 1000;

/** Les raccourcis de la roue, avec l’heure par défaut en tête. */
export const HEURES_COURANTES = [HEURE_PAR_DEFAUT, '08:00', '12:00', '18:00'];

/** « 14:20 » se lit ; « 25:00 », « 14 » et vide ne se lisent pas. */
export const heureLisible = (heure) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(heure ?? ''));

/**
 * Échéance choisie : `{ instant }` (Date réelle), ou `{ erreur }` : 'dateRequise', 'heureInvalide', 'datePassee', 'dateLoin'.
 * `jour` : AAAA-MM-JJ (jour de l'école) ; `heure` : HH:MM. Une heure illisible est refusée, jamais remplacée.
 */
export const verifierEcheance = ({ jour, heure = HEURE_PAR_DEFAUT }, maintenant = new Date()) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(jour ?? ''))) return { erreur: 'dateRequise' };
  const instant = instantEcole(jour, heureLisible(heure) ? heure : HEURE_PAR_DEFAUT);
  if (Number.isNaN(instant.getTime())) return { erreur: 'dateRequise' };
  if (!heureLisible(heure)) return { erreur: 'heureInvalide' };
  const ecart = instant.getTime() - new Date(maintenant).getTime();
  if (ecart <= 0) return { erreur: 'datePassee' };
  if (ecart > UN_AN_MS) return { erreur: 'dateLoin' };
  return { instant };
};
