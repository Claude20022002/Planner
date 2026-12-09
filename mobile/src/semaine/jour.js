// Rôle : logique de la vue Jour du Planning (avenant 2) : jours de la semaine affichée, séances, examens et événements d'un jour.
import { toLocalISODate } from '../../../shared/session.js';

/** Date de midi d'un jour « AAAA-MM-JJ » : à l'abri des changements d'heure */
const midi = (iso) => new Date(`${iso}T12:00:00`);

/** Lundi (date locale) de la semaine d'un jour « AAAA-MM-JJ » */
export const lundiDuJour = (iso) => {
  const d = midi(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

/** Les six jours de cours d'une semaine, du lundi au samedi (la période lue par le Planning) */
export const joursDeCours = (lundi) => Array.from({ length: 6 }, (_, i) => {
  const d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + i, 12);
  return toLocalISODate(d);
});

/** Jour suivant (sens 1) ou précédent (sens -1), en sautant le dimanche, jour sans cours ni données */
export const decalerJour = (iso, sens) => {
  const d = midi(iso);
  do d.setDate(d.getDate() + sens); while (d.getDay() === 0);
  return toLocalISODate(d);
};

/** Le jour à montrer en passant à la vue Jour : le jour retenu s'il est dans la semaine, sinon aujourd'hui, sinon le lundi */
export const jourDansLaSemaine = (jourRetenu, lundi, aujourdhui) => {
  const jours = joursDeCours(lundi);
  if (jours.includes(jourRetenu)) return jourRetenu;
  return jours.includes(aujourdhui) ? aujourdhui : jours[0];
};

/** Séances d'un jour, triées par heure de début */
export const seancesDuJour = (seances, iso) => seances.filter((s) => s.start && toLocalISODate(s.start) === iso).sort((a, b) => a.start - b.start);

export const examensDuJour = (examens, iso) => examens.filter((x) => x.date === iso);

/** Événements qui couvrent ce jour (vacances, férié, période d'examens…) */
export const evenementsDuJour = (evenements, iso) => evenements.filter((e) => e.date_debut <= iso && e.date_fin >= iso);
