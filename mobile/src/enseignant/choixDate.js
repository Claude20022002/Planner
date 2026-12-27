// Rôle : règles de l'échéance d'un devoir (avenant MOB-16 5, question 4) : heures par demi-heure, 23 h 59 par défaut, échéance à venir et à moins d'un an, à l'heure de l'école. Le jour se choisit dans formulaire/ChampDate (calendrier maison, sans dépendance).
import { instantEcole } from '../../../shared/dates.js';

export const HEURE_PAR_DEFAUT = '23:59';
// Le serveur refuse au-delà de 366 jours ; le téléphone s'arrête à 365 pour ne jamais être refusé de justesse.
const UN_AN_MS = 365 * 24 * 3600 * 1000;

const deux = (n) => String(n).padStart(2, '0');

const DEMI_HEURES = Array.from({ length: 48 }, (_, i) => `${deux(Math.floor(i / 2))}:${i % 2 ? '30' : '00'}`);
const MATIN = DEMI_HEURES.indexOf('08:00');

/** 23:59 d'abord (le défaut : jusqu'au bout de la journée), puis de 08:00 à 23:30, et la nuit en dernier : la liste défile. */
export const HEURES = [HEURE_PAR_DEFAUT, ...DEMI_HEURES.slice(MATIN), ...DEMI_HEURES.slice(0, MATIN)];

/**
 * Échéance choisie : `{ instant }` (Date réelle), ou `{ erreur }` : 'dateRequise', 'datePassee', 'dateLoin'.
 * `jour` : AAAA-MM-JJ (jour de l'école) ; `heure` : HH:MM.
 */
export const verifierEcheance = ({ jour, heure = HEURE_PAR_DEFAUT }, maintenant = new Date()) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(jour ?? ''))) return { erreur: 'dateRequise' };
  const instant = instantEcole(jour, /^([01]\d|2[0-3]):[0-5]\d$/.test(heure) ? heure : HEURE_PAR_DEFAUT);
  if (Number.isNaN(instant.getTime())) return { erreur: 'dateRequise' };
  const ecart = instant.getTime() - new Date(maintenant).getTime();
  if (ecart <= 0) return { erreur: 'datePassee' };
  if (ecart > UN_AN_MS) return { erreur: 'dateLoin' };
  return { instant };
};
