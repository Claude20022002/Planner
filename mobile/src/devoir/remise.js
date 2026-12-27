// Rôle : dire quand un devoir est rendu (COU-02, suivi des rendus) : à rendre, en retard, rendu à temps ou en retard et de combien. Lu par l'étudiant sur son devoir, et par l'enseignant sur chaque copie.
import { jourEtHeure } from '../quand';

const LONG = { weekday: 'short', day: 'numeric', month: 'short' };
const MINUTE = 60_000;
const HEURE = 60 * MINUTE;
const JOUR = 24 * HEURE;

/** Retard entre la date limite et la remise : `{ cle, count }`, arrondi à l'unité entamée ; null sans retard ou sans date. */
export const ecartRetard = (limite, renduLe) => {
  const ecart = Date.parse(renduLe) - Date.parse(limite);
  if (!(ecart >= 0)) return null;
  if (ecart < HEURE) return { cle: 'minutes', count: Math.max(1, Math.ceil(ecart / MINUTE)) };
  if (ecart < JOUR) return { cle: 'heures', count: Math.ceil(ecart / HEURE) };
  return { cle: 'jours', count: Math.ceil(ecart / JOUR) };
};

/** « Rendu le 26 déc., 14 h, à temps » ; « Rendu le 28 déc., 9 h, en retard de 2 jours » ; « Rendu sur papier ». */
export const direRendu = (rendu, limite, t, langue) => {
  if (rendu.mode_rendu === 'papier') return t('app.remise.papier');
  const date = jourEtHeure(rendu.rendu_le, langue);
  if (!rendu.en_retard) return t('app.remise.aTemps', { date });
  const ecart = ecartRetard(limite, rendu.rendu_le);
  return ecart ? t('app.remise.enRetard', { date, duree: t(`app.remise.${ecart.cle}`, { count: ecart.count }) }) : t('app.remise.enRetardCourt', { date });
};

/**
 * Où en est l'étudiant : `{ phrase, aide }`. `aide` dit l'effet d'un dépôt après la date limite ; vide quand
 * il n'y a plus rien à déposer (copie notée).
 */
export const direRemise = ({ devoir, rendu }, t, langue, maintenant = new Date()) => {
  const limite = devoir?.date_limite;
  if (!limite) return { phrase: '', aide: '' };
  const passee = new Date(limite) <= maintenant;
  const note = rendu?.note !== null && rendu?.note !== undefined;
  if (rendu) return { phrase: direRendu(rendu, limite, t, langue), aide: passee && !rendu.en_retard && !note ? t('app.remise.remplacerTard') : '' };
  const date = jourEtHeure(limite, langue, LONG);
  return passee ? { phrase: t('app.remise.nonRendu', { date }), aide: t('app.remise.encorePossible') } : { phrase: t('app.remise.aRendre', { date }), aide: '' };
};
