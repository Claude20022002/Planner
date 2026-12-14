// Rôle : dates relatives courtes du fil des alertes (lot 13o) : « à l'instant », « il y a 5 min », « il y a 2 h », « hier », le jour de la semaine, puis le jour et le mois ; écart en jours civils, partagé avec les sections du fil.
import { localeEcran } from '../../../shared/dates.js';
import { textesAlertes } from './liste';

const MINUTE = 60 * 1000;
const HEURE = 60 * MINUTE;
/** Les jours 2 à 6 avant aujourd'hui : « Cette semaine », et le jour de la semaine pour la date */
export const JOURS_SEMAINE = 6;

const debutJour = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Jours civils locaux entre la date et maintenant : 0 aujourd'hui, 1 hier ; un changement d'heure ne compte pas. */
export const ecartJours = (date, maintenant) => Math.round((debutJour(maintenant) - debutJour(date)) / (24 * HEURE));

/** La date courte d'une ligne du fil ; '' pour une date illisible. Une date à venir (horloge décalée) vaut « à l'instant ». */
export const dateRelative = (date, maintenant, langue) => {
  const d = date instanceof Date ? date : new Date(date);
  if (!date || Number.isNaN(d.getTime())) return '';
  const tx = textesAlertes(langue).dates;
  const ecart = maintenant - d;
  if (ecart < MINUTE) return tx.instant;
  if (ecart < HEURE) return tx.minutes.replace('{{n}}', String(Math.floor(ecart / MINUTE)));
  const jours = ecartJours(d, maintenant);
  if (jours <= 0) return tx.heures.replace('{{n}}', String(Math.floor(ecart / HEURE)));
  if (jours === 1) return tx.hier;
  const locale = localeEcran(langue);
  if (jours <= JOURS_SEMAINE) return d.toLocaleDateString(locale, { weekday: 'long' });
  const annee = d.getFullYear() === maintenant.getFullYear() ? {} : { year: 'numeric' };
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short', ...annee });
};
