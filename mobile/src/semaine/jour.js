// Rôle : contenu d'un jour du Planning (détail du jour choisi dans le Mois) : séances, examens et événements de ce jour.
import { toLocalISODate } from '../../../shared/session.js';

/** Séances d'un jour, triées par heure de début */
export const seancesDuJour = (seances, iso) => seances.filter((s) => s.start && toLocalISODate(s.start) === iso).sort((a, b) => a.start - b.start);

export const examensDuJour = (examens, iso) => examens.filter((x) => x.date === iso);

/** Événements qui couvrent ce jour (vacances, férié, période d'examens…) */
export const evenementsDuJour = (evenements, iso) => evenements.filter((e) => e.date_debut <= iso && e.date_fin >= iso);
