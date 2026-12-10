import { byStart } from '../../../shared/session.js';

/**
 * Règles pures du fil du jour de Maintenant (plan mob-version-a.md, § 4.4, A6 à A10) :
 *  - elementsFil : les séances dans l'ordre, avec les pauses entre deux séances qui ont lieu (A7)
 *    et, aujourd'hui, le repère « maintenant » quand il tombe entre deux séances (A6) ;
 *  - duree : heures et minutes d'une séance (A8) ;
 *  - casseNormale : « Nadia OUAZZANI » → « Nadia Ouazzani » (A9, RI-26) ;
 *  - lieuSeance : salle, bâtiment et étage quand ils existent, ou « à distance » (A10).
 * Les heures suivent le modèle « mural » de shared/dates.js (maintenantEcole()).
 */

const MINUTE_MS = 60 * 1000;
// Une séance annulée, ou sans nouvelle date, n'occupe pas son créneau : elle ne borne pas de pause
const SANS_MOMENT = new Set(['annule', 'a_reprogrammer']);
const aLieu = (s) => Boolean(s.start && s.end) && !SANS_MOMENT.has(s.status);

/**
 * @param {Array} seances - les séances du jour (une seule date)
 * @param {Date|null} maintenant - l'heure de l'école si le jour est aujourd'hui, sinon null
 * @returns {Array<{ type: 'seance', seance } | { type: 'pause', minutes } | { type: 'maintenant' }>}
 */
export const elementsFil = (seances, maintenant = null) => {
  const triees = [...seances].sort(byStart);
  const elements = [];
  let finPrecedente = null;
  let repere = false;
  for (const s of triees) {
    if (aLieu(s) && finPrecedente) {
      const minutes = Math.round((s.start - finPrecedente) / MINUTE_MS);
      if (minutes > 0) elements.push({ type: 'pause', minutes });
      // Le repère tombe dans le creux : après la fin de la précédente, avant le début de celle-ci
      if (maintenant && !repere && finPrecedente <= maintenant && s.start > maintenant) {
        elements.push({ type: 'maintenant' });
        repere = true;
      }
    }
    elements.push({ type: 'seance', seance: s });
    if (aLieu(s) && (!finPrecedente || s.end > finPrecedente)) finPrecedente = s.end;
  }
  return elements;
};

/** Durée d'une séance : { heures, minutes }, ou null sans heures */
export const duree = (s) => {
  if (!s?.start || !s?.end || s.end <= s.start) return null;
  const total = Math.round((s.end - s.start) / MINUTE_MS);
  return { heures: Math.floor(total / 60), minutes: total % 60 };
};

const capitaliser = (mot) => mot.charAt(0).toLocaleUpperCase() + mot.slice(1).toLocaleLowerCase();

/** Un mot tout en capitales (deux lettres au moins) reprend la casse normale ; les autres restent tels quels */
export const casseNormale = (nom) =>
  String(nom ?? '').replace(/[\p{L}]{2,}/gu, (mot) => (mot === mot.toLocaleUpperCase() && mot !== mot.toLocaleLowerCase() ? capitaliser(mot) : mot));

/**
 * Lieu d'une séance : « salle G-S01 · bâtiment Gandhi · étage 2 », ou « à distance ».
 * @param {Function} t - la traduction (clés a.seance.*)
 */
export const lieuSeance = (t, s) => {
  if (s.aDistance) return t('a.seance.aDistance');
  if (!s.room) return null;
  const etage = typeof s.floor === 'number' ? (s.floor === 0 ? t('a.seance.rezDeChaussee') : t('a.seance.etage', { etage: s.floor })) : null;
  return [t('a.seance.salle', { salle: s.room }), s.building ? t('a.seance.batiment', { batiment: s.building }) : null, etage].filter(Boolean).join(' · ');
};

/** « 1 h 45 », « 2 h », « 45 min » */
export const texteDuree = (t, d) => {
  if (!d) return null;
  if (!d.heures) return t('a.seance.dureeMinutes', { minutes: d.minutes });
  if (!d.minutes) return t('a.seance.dureeHeures', { heures: d.heures });
  return t('a.seance.duree', { heures: d.heures, minutes: String(d.minutes).padStart(2, '0') });
};
