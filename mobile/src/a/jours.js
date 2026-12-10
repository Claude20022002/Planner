/**
 * Bande des sept jours de l'écran Maintenant (version A, question 6) : la semaine qui contient le
 * jour choisi, depuis le premier jour de la semaine de l'école, et le passage aux semaines voisines.
 * Règle pure sur des dates AAAA-MM-JJ, calculées en UTC : jamais le fuseau du téléphone (M-10).
 * Le jour d'aujourd'hui vient de shared/dates.js (aujourdhui()), à l'heure de l'école.
 */

/** Lundi (0 = dimanche), comme le site (dashboard/periodes.js) et la grille (shared/grilleEdt.js) */
export const PREMIER_JOUR = 1;

const JOUR_MS = 24 * 60 * 60 * 1000;
const versTemps = (date) => Date.parse(`${String(date).slice(0, 10)}T00:00:00Z`);
const versDate = (temps) => new Date(temps).toISOString().slice(0, 10);

/** La date n jours plus tard (n négatif : plus tôt) */
export const decalerJours = (date, n) => versDate(versTemps(date) + n * JOUR_MS);

/** Jour de la semaine d'une date : 0 pour dimanche, 6 pour samedi */
export const jourDeSemaine = (date) => new Date(versTemps(date)).getUTCDay();

/** Premier jour de la semaine qui contient la date */
export const debutSemaine = (date, premierJour = PREMIER_JOUR) => decalerJours(date, -((jourDeSemaine(date) - premierJour + 7) % 7));

/** Dernier jour de la semaine qui contient la date */
export const finSemaine = (date, premierJour = PREMIER_JOUR) => decalerJours(debutSemaine(date, premierJour), 6);

/**
 * Les sept jours de la semaine du jour choisi :
 * [{ date, jourSemaine, numero, aujourdhui, choisi }], dans l'ordre de la semaine de l'école.
 */
export const bandeJours = (choisi, aujourdhui, premierJour = PREMIER_JOUR) => {
  const debut = debutSemaine(choisi, premierJour);
  return Array.from({ length: 7 }, (_, i) => {
    const date = decalerJours(debut, i);
    return { date, jourSemaine: jourDeSemaine(date), numero: Number(date.slice(8, 10)), aujourdhui: date === aujourdhui, choisi: date === choisi };
  });
};

/**
 * Jour choisi après « semaine précédente » (sens -1) ou « semaine suivante » (sens 1) : aujourd'hui
 * si l'on revient sur la semaine en cours, sinon le premier jour de la semaine atteinte.
 */
export const changerDeSemaine = (choisi, sens, aujourdhui, premierJour = PREMIER_JOUR) => {
  const debut = debutSemaine(decalerJours(choisi, 7 * sens), premierJour);
  return debut === debutSemaine(aujourdhui, premierJour) ? aujourdhui : debut;
};

const versUtc = (date) => new Date(versTemps(date));

/**
 * Dates de la semaine en mots (A12) : « 7–13 décembre », « 29 décembre – 4 janvier ». Dans l'ordre
 * de la langue quand le moteur sait former un intervalle (formatRange) ; sinon « 7 – 13 décembre ».
 * @param {string} debut - AAAA-MM-JJ
 * @param {string} fin - AAAA-MM-JJ
 * @param {string} locale - par exemple « fr-FR »
 */
export const plageSemaine = (debut, fin, locale) => {
  const format = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'long' });
  if (typeof format.formatRange === 'function') return format.formatRange(versUtc(debut), versUtc(fin));
  const memeMois = debut.slice(0, 7) === fin.slice(0, 7);
  const jourSeul = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric' });
  return `${memeMois ? jourSeul.format(versUtc(debut)) : format.format(versUtc(debut))} – ${format.format(versUtc(fin))}`;
};
