// Rôle : données fictives de la galerie du renouveau : six séances, une par état, pour montrer le gabarit
// unique sans serveur ni session, et une journée d'essai pour le tableau de bord. Aucune école, aucun
// domaine, aucun nom de personne : des matières, des salles et des codes d'essai (scripts/verifier-neutre.mjs).
import { formatHeure, toLocalISODate } from '../../../shared/session.js';

/** Le jour donné à une heure « HH:MM » : une Date qui porte l'heure de l'école, comme les séances du serveur */
const aHeure = (isoDate, heure) => {
  const [annee, mois, jour] = isoDate.split('-').map(Number);
  const [heures, minutes] = heure.split(':').map(Number);
  return new Date(annee, mois - 1, jour, heures, minutes);
};

const seance = (date, donnees) => ({
  ...donnees,
  date,
  start: aHeure(date, donnees.debut),
  end: aHeure(date, donnees.fin),
  startLabel: formatHeure(donnees.debut),
  endLabel: formatHeure(donnees.fin),
});

/** Les six séances d'essai, à la date du jour, dans l'ordre de la journée */
export const SEANCES_FICTIVES = Object.freeze(
  [
    { id: 'essai-1', debut: '08:30', fin: '10:00', course: 'Algorithmique', courseType: 'Cours', room: 'B12', status: 'realise' },
    { id: 'essai-2', debut: '10:15', fin: '11:45', course: 'Mathématiques', courseType: 'Travaux dirigés', room: 'B12', status: 'confirme' },
    { id: 'essai-3', debut: '13:30', fin: '15:00', course: 'Physique', courseType: 'Travaux pratiques', room: 'Labo 3', status: 'planifie' },
    { id: 'essai-4', debut: '15:15', fin: '16:45', course: 'Anglais', courseType: 'Cours', room: 'C04', status: 'reporte' },
    { id: 'essai-5', debut: '17:00', fin: '18:30', course: 'Histoire', courseType: 'Travaux dirigés', room: 'C04', status: 'a_reprogrammer' },
    { id: 'essai-6', debut: '18:45', fin: '20:15', course: 'Droit', courseType: 'Cours', room: 'Amphi 1', status: 'annule' },
  ].map((donnees) => Object.freeze(seance(toLocalISODate(new Date()), donnees)))
);

/** L'état d'une journée d'essai déjà chargée : ni chargement, ni échec, ni hors ligne */
export const ETAT_FICTIF = Object.freeze({ chargement: false, erreur: false, horsLigne: false, le: null });

/**
 * Une journée d'essai pour le tableau de bord de la galerie : il est 10:05, la séance de 10:15 est la
 * prochaine, les quatre autres suivent. `changements` : deux alertes, à la forme de celles du serveur.
 */
export const JOURNEE_FICTIVE = Object.freeze({
  maintenant: aHeure(toLocalISODate(new Date()), '10:05'),
  vedette: Object.freeze({ session: SEANCES_FICTIVES[1], phase: 'next' }),
  duJour: Object.freeze([SEANCES_FICTIVES[2], SEANCES_FICTIVES[3], SEANCES_FICTIVES[4], SEANCES_FICTIVES[5]]),
  changements: Object.freeze([
    Object.freeze({ id_notification: 'essai-1', titre: 'Cours reporté', message: 'La séance de 15:15 est reportée à une date à venir.' }),
    Object.freeze({ id_notification: 'essai-2', titre: 'Salle modifiée', message: 'La séance de 13:30 a lieu en Labo 3.' }),
  ]),
});
