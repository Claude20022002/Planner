// Rôle : écrire une heure, une date avec son heure, une période. Le seul endroit qui le fait, pour que tous les écrans disent la même chose (audit MOB-15, § 11.1).
import { localeEcran } from '../../shared/dates.js';

// Entre « 8 », « h » et « 30 », une espace qui ne coupe pas la ligne
const FINE = '\u00a0';
const anglais = (langue) => String(langue ?? '').startsWith('en');

/**
 * Le téléphone écrit-il « 8 AM » ou « 08:00 » ? Lu dans la région du téléphone (réponse 4 du chef),
 * pour l'anglais seulement : en français, toujours « 8 h ».
 */
export const douzeHeures = (langue) => {
  if (!anglais(langue)) return false;
  try {
    return Boolean(new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12);
  } catch {
    return false;
  }
};

/** « 08:30 », « 08:30:00 », une date ISO ou une Date deviennent { h, m } ; null si rien n'est lisible */
const lire = (valeur) => {
  if (valeur === null || valeur === undefined || valeur === '') return null;
  const courte = typeof valeur === 'string' ? /^(\d{1,2}):(\d{2})/.exec(valeur) : null;
  if (courte) return { h: Number(courte[1]), m: Number(courte[2]) };
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? null : { h: date.getHours(), m: date.getMinutes() };
};

/** « 8 h », « 8 h 30 » ; en anglais « 8 AM » ou « 08:00 », selon le téléphone. '' si l'heure manque. */
export const heure = (valeur, langue) => {
  const lue = lire(valeur);
  if (!lue) return '';
  const minutes = String(lue.m).padStart(2, '0');
  if (!anglais(langue)) return `${lue.h}${FINE}h${lue.m ? `${FINE}${minutes}` : ''}`;
  if (!douzeHeures(langue)) return `${String(lue.h).padStart(2, '0')}:${minutes}`;
  return `${lue.h % 12 || 12}${lue.m ? `:${minutes}` : ''}${FINE}${lue.h < 12 ? 'AM' : 'PM'}`;
};

const enTete = (texte, majuscule) => (majuscule ? texte.charAt(0).toUpperCase() + texte.slice(1) : texte);

/** « de 8 h 30 à 10 h » ; « De … » en début de ligne (`majuscule`). Une seule heure connue : elle seule. */
export const deA = (debut, fin, langue, { majuscule = false } = {}) => {
  const [a, b] = [heure(debut, langue), heure(fin, langue)];
  if (!a || !b) return a || b;
  return enTete(anglais(langue) ? `from ${a} to ${b}` : `de ${a} à ${b}`, majuscule);
};

/** Un jour « AAAA-MM-JJ » est lu à midi : aucun fuseau ne le fait changer de jour */
const enDate = (valeur) => new Date(typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valeur) ? `${valeur}T12:00:00` : valeur);

const COURT = { day: 'numeric', month: 'short' };

/** « 3 déc. », « 1er déc. » ; `options` de toLocaleDateString. '' si la date manque ou n'en est pas une. */
export const jour = (valeur, langue, options = COURT) => {
  if (!valeur) return '';
  const date = enDate(valeur);
  if (Number.isNaN(date.getTime())) return '';
  const texte = date.toLocaleDateString(localeEcran(langue), options);
  return anglais(langue) ? texte : texte.replace(/(^|\s)1(?=\s|$)/, '$11er');
};

/** « 3 déc., 8 h 30 » */
export const jourEtHeure = (valeur, langue, options = COURT) => [jour(valeur, langue, options), heure(valeur, langue)].filter(Boolean).join(', ');

/** « du 21 déc. au 3 janv. » ; un seul jour, ou une seule date connue : elle seule. */
export const duAu = (debut, fin, langue, { options = COURT, majuscule = false } = {}) => {
  const [a, b] = [jour(debut, langue, options), jour(fin, langue, options)];
  if (!a || !b || a === b) return a || b;
  return enTete(anglais(langue) ? `from ${a} to ${b}` : `du ${a} au ${b}`, majuscule);
};
