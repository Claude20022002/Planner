// Rôle : données fictives de la galerie du renouveau : six séances, une par état, pour montrer le gabarit
// unique sans serveur ni session, une journée d'essai pour le tableau de bord et une semaine d'essai. Aucune
// école, aucun domaine, aucun nom de personne : des matières, des salles et des codes d'essai
// (scripts/verifier-neutre.mjs).
import { formatHeure, toLocalISODate } from '../../../shared/session.js';
import { decaler, joursDeLaSemaine, lundiDe } from './agenda';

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

/** Le lundi de la semaine en cours, et la date du jour de rang donné dans cette semaine */
const LUNDI_FICTIF = lundiDe(new Date());
const jourDeLaSemaine = (rang) => toLocalISODate(decaler(LUNDI_FICTIF, rang));

/** Les séances d'essai de la semaine, rangées par jour : deux le lundi, une le mardi, trois le mercredi… */
const SEANCES_SEMAINE = [
  [0, { id: 'essai-semaine-1', debut: '08:30', fin: '10:00', course: 'Algorithmique', courseType: 'Cours', room: 'B12', status: 'realise' }],
  [0, { id: 'essai-semaine-2', debut: '10:15', fin: '11:45', course: 'Mathématiques', courseType: 'Travaux dirigés', room: 'B12', status: 'confirme' }],
  [1, { id: 'essai-semaine-3', debut: '13:30', fin: '15:00', course: 'Physique', courseType: 'Travaux pratiques', room: 'Labo 3', status: 'planifie' }],
  [2, { id: 'essai-semaine-4', debut: '08:30', fin: '10:00', course: 'Algorithmique', courseType: 'Cours', room: 'B12', status: 'confirme' }],
  [2, { id: 'essai-semaine-5', debut: '10:15', fin: '11:45', course: 'Mathématiques', courseType: 'Travaux dirigés', room: 'B12', status: 'planifie' }],
  [2, { id: 'essai-semaine-6', debut: '13:30', fin: '15:00', course: 'Physique', courseType: 'Travaux pratiques', room: 'Labo 3', status: 'planifie' }],
  [3, { id: 'essai-semaine-7', debut: '15:15', fin: '16:45', course: 'Anglais', courseType: 'Cours', room: 'C04', status: 'reporte' }],
  [4, { id: 'essai-semaine-8', debut: '09:00', fin: '10:30', course: 'Histoire', courseType: 'Travaux dirigés', room: 'C04', status: 'planifie' }],
  [4, { id: 'essai-semaine-9', debut: '11:00', fin: '12:30', course: 'Droit', courseType: 'Cours', room: 'Amphi 1', status: 'a_reprogrammer' }],
].map(([rang, donnees]) => Object.freeze(seance(jourDeLaSemaine(rang), donnees)));

/**
 * Une semaine d'essai pour la galerie : les six jours, des séances, deux événements (des vacances sur deux
 * jours, un stage dont la date reste à confirmer) et un examen le samedi. Il est 10:05 le mercredi : le
 * trait de l'heure se pose entre la séance de 08:30 et celle de 10:15.
 */
export const SEMAINE_FICTIVE = Object.freeze({
  lundi: LUNDI_FICTIF,
  jours: Object.freeze(joursDeLaSemaine(LUNDI_FICTIF)),
  maintenant: aHeure(jourDeLaSemaine(2), '10:05'),
  seances: Object.freeze(SEANCES_SEMAINE),
  evenements: Object.freeze([
    Object.freeze({ id: 'essai-evenement-1', titre: 'Vacances d’hiver', type: 'vacances', date_debut: jourDeLaSemaine(3), date_fin: jourDeLaSemaine(4), heure_debut: null, heure_fin: null, date_confirmee: true }),
    Object.freeze({ id: 'essai-evenement-2', titre: 'Stage d’observation', type: 'stage', date_debut: jourDeLaSemaine(1), date_fin: jourDeLaSemaine(1), heure_debut: '14:00', heure_fin: '17:00', date_confirmee: false }),
  ]),
  examens: Object.freeze([
    Object.freeze({ id: 'essai-examen-1', titre: 'Examen écrit', date: jourDeLaSemaine(5), heure_debut: '09:00', heure_fin: '11:00', cours: Object.freeze({ code: 'ESS-1', nom: 'Mathématiques' }), salles: Object.freeze(['Amphi 1']), convocation: null }),
  ]),
  etat: ETAT_FICTIF,
});
