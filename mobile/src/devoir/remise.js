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

/** Notée, ou validée sans note (COU-18). Un serveur plus ancien n'envoie pas `traite` : la note suffit. */
export const estTraite = (rendu) => rendu?.traite === true || (rendu?.note ?? null) !== null;

/** Avant la date limite : ce qui se passera après. Rien pour une école dont le serveur ne connaît pas encore la règle. */
const direRegle = (devoir, t, langue) => (devoir.regle_retard
  ? t(`app.remise.regles.${devoir.regle_retard}`, { date: jourEtHeure(devoir.date_fermeture, langue, LONG) })
  : '');

/**
 * Où en est l'étudiant : `{ phrase, aide, ferme }`. `aide` dit l'effet d'un dépôt après la date limite ; `ferme` :
 * plus aucune copie n'est acceptée. Les dates reçues sont les siennes, délai accordé compris.
 */
export const direRemise = ({ devoir, rendu }, t, langue, maintenant = new Date()) => {
  const limite = devoir?.date_limite;
  if (!limite) return { phrase: '', aide: '', ferme: false };
  const passee = new Date(limite) <= maintenant;
  const fin = devoir.date_fermeture;
  const ferme = devoir.depot_ouvert === false || Boolean(fin && new Date(fin) <= maintenant);
  const traite = estTraite(rendu);
  const dire = (cle, valeur) => t(`app.remise.${cle}`, { date: jourEtHeure(valeur, langue, LONG) });
  if (rendu) {
    let aide = '';
    if (!traite && ferme) aide = t('app.remise.remplacerFerme');
    else if (!traite && passee && !rendu.en_retard) aide = t('app.remise.remplacerTard');
    return { phrase: direRendu(rendu, limite, t, langue), aide, ferme };
  }
  if (!passee) return { phrase: dire(devoir.delai_accorde ? 'aRendreDelai' : 'aRendre', limite), aide: direRegle(devoir, t, langue), ferme };
  if (ferme) return { phrase: dire('nonRenduFerme', limite), aide: fin ? dire('depotFerme', fin) : '', ferme };
  return { phrase: dire('nonRendu', limite), aide: fin ? dire('encoreJusquau', fin) : t('app.remise.encorePossible'), ferme };
};
