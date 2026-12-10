// Rôle : données fictives de la galerie du renouveau : six séances, une par état, pour montrer le gabarit
// unique sans serveur ni session. Aucune école, aucun domaine, aucun nom de personne : des matières, des
// salles et des codes d'essai (scripts/verifier-neutre.mjs).
import { formatHeure, toLocalISODate } from '../../../shared/session.js';

const seance = (donnees) => ({ ...donnees, startLabel: formatHeure(donnees.start), endLabel: formatHeure(donnees.end) });

/** Les six séances d'essai, à la date du jour, dans l'ordre de la journée */
export const SEANCES_FICTIVES = Object.freeze(
  [
    { id: 'essai-1', start: '08:30', end: '10:00', course: 'Algorithmique', courseType: 'Cours', room: 'B12', status: 'realise' },
    { id: 'essai-2', start: '10:15', end: '11:45', course: 'Mathématiques', courseType: 'Travaux dirigés', room: 'B12', status: 'confirme' },
    { id: 'essai-3', start: '13:30', end: '15:00', course: 'Physique', courseType: 'Travaux pratiques', room: 'Labo 3', status: 'planifie' },
    { id: 'essai-4', start: '15:15', end: '16:45', course: 'Anglais', courseType: 'Cours', room: 'C04', status: 'reporte' },
    { id: 'essai-5', start: '17:00', end: '18:30', course: 'Histoire', courseType: 'Travaux dirigés', room: 'C04', status: 'a_reprogrammer' },
    { id: 'essai-6', start: '18:45', end: '20:15', course: 'Droit', courseType: 'Cours', room: 'Amphi 1', status: 'annule' },
  ].map((donnees) => Object.freeze(seance({ ...donnees, date: toLocalISODate(new Date()) })))
);
