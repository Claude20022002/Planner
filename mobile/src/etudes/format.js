/**
 * Formats des écrans Études, selon la langue de l'écran (fr-FR ou en-GB).
 */
import { localeEcran } from '../../../shared/dates.js';

/** Heure HH:MM d'un instant ISO, ou '' */
export const heureCourte = (iso, langue) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString(localeEcran(langue), { hour: '2-digit', minute: '2-digit' });
};

/** Jour court (« 3 déc. ») d'une date AAAA-MM-JJ (ou ISO), ou '' */
export const dateCourte = (iso, langue) => {
  if (!iso) return '';
  return new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), {
    day: 'numeric',
    month: 'short',
  });
};

/** Jour long (« mer. 9 déc. ») d'une date AAAA-MM-JJ (ou ISO), ou '' */
export const dateLongue = (iso, langue) => {
  if (!iso) return '';
  return new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

/** Mois en toutes lettres (« novembre 2026 ») d'une clé AAAA-MM ; null si la clé n'est pas un mois */
export const moisLibelle = (cle, langue) => {
  const m = /^(\d{4})-(\d{2})$/.exec(String(cle ?? ''));
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, 1).toLocaleDateString(localeEcran(langue), {
    month: 'long',
    year: 'numeric',
  });
};
