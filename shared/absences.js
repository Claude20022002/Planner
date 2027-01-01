/**
 * Rôle : règles de saisie d'une absence d'enseignant, lues par le serveur, le site et le téléphone.
 * Dates AAAA-MM-JJ, bords compris. Limites fixées par le chef le 28 décembre 2026.
 */

/** Absence déclarée pour soi : durée et ancienneté du début. */
export const JOURS_MAX_POUR_SOI = 60;
export const JOURS_AVANT_MAX_POUR_SOI = 30;
/** Absence déclarée pour un enseignant par qui traite les changements. */
export const JOURS_MAX_POUR_AUTRUI = 366;
export const MOTIF_ABSENCE_MAX = 500;

const JOUR_MS = 24 * 60 * 60 * 1000;
const enUtc = (date) => Date.parse(`${date}T00:00:00Z`);

/** Vrai pour une date AAAA-MM-JJ qui existe : le 31 février est refusé. */
export const estJour = (valeur) =>
  typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valeur) && !Number.isNaN(enUtc(valeur)) && new Date(enUtc(valeur)).toISOString().slice(0, 10) === valeur;

export const ajouterJours = (date, n) => new Date(enUtc(date) + n * JOUR_MS).toISOString().slice(0, 10);

/** Du 5 au 5 : un jour. */
export const nombreDeJours = (debut, fin) => Math.round((enUtc(fin) - enUtc(debut)) / JOUR_MS) + 1;

/** Le code de la première règle de dates non tenue, ou null. `jour` : aujourd'hui, à l'heure de l'école. */
export const refusDates = ({ date_debut: debut, date_fin: fin }, { pourSoi, jour }) => {
  if (!estJour(debut) || !estJour(fin)) return 'DATES_INVALIDES';
  if (fin < debut) return 'FIN_AVANT_DEBUT';
  if (pourSoi && debut < ajouterJours(jour, -JOURS_AVANT_MAX_POUR_SOI)) return 'DEBUT_TROP_ANCIEN';
  if (nombreDeJours(debut, fin) > (pourSoi ? JOURS_MAX_POUR_SOI : JOURS_MAX_POUR_AUTRUI)) return 'ABSENCE_TROP_LONGUE';
  return null;
};
