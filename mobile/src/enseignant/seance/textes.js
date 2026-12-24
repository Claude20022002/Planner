// Rôle : textes des actions de séance de l'enseignant (MOB-16, lots 1b et 2), français et anglais sur le même sens (conception, § 12), et le rappel de la séance en tête de la feuille.
import { formatDayLabel } from '../../../../shared/session.js';
import { deA } from '../../quand';

/** Le paquet de la langue de l'écran */
export const textesSeance = (langue) => ((langue || '').startsWith('en') ? en : fr);

/** « Cours, Groupe » : la séance que la feuille d'actions concerne */
export const titreSeance = (seance) => [seance?.course, seance?.group].filter(Boolean).join(', ');

/** « lundi 5 octobre, de 8 h à 10 h » : le jour et l'heure de la séance rappelée */
export const rappelSeance = (seance, langue) =>
  [seance?.date ? formatDayLabel(seance.date, langue) : '', deA(seance?.startLabel, seance?.endLabel, langue)].filter(Boolean).join(', ');

export const fr = {
  actions: 'Actions de la séance',
  declarerAbsence: 'Déclarer une absence',
  titreAbsence: 'Déclarer une absence pour cette journée',
  date: 'Date',
  motif: 'Motif',
  confirmationAbsence: (date) => `Tous vos créneaux du ${date} seront bloqués. La scolarité sera prévenue.`,
  absenceEnvoyee: (date) => `Absence déclarée pour le ${date}.`,
  erreurAbsence: 'L’absence n’a pas été confirmée. Vérifiez votre journée avant de réessayer.',
  demanderReport: 'Demander un report',
  nouveauCreneau: 'Nouveau créneau',
  aucunCreneau: 'Aucun créneau disponible.',
  confirmationReport: 'La séance garde son créneau jusqu’à la validation du report.',
  envoyerDemande: 'Envoyer la demande',
  reportEnvoyee: 'Demande de report envoyée.',
  erreurReport: 'La demande de report n’a pas été confirmée.',
  erreurCreneaux: 'Les créneaux libres n’ont pas pu s’afficher. Réessayez.',
  motifRequis: 'Indiquez le motif.',
  reessayer: 'Réessayer',
  retour: 'Retour',
  chargement: 'Chargement…',
  horsLigne: 'Pas de connexion. Réessayez une fois en ligne.',
  ecrireGroupe: 'Écrire au groupe',
  prevenirRetard: 'Prévenir le groupe d’un retard',
  heureArrivee: 'Heure d’arrivée prévue',
  heureRequise: 'Indiquez l’heure d’arrivée prévue.',
  titreRetard: (cours) => `Retard : ${cours}`,
  corpsRetard: (heure, debut) => `J’arriverai vers ${heure} pour la séance de ${debut}. Merci de m’attendre.`,
  etats: {
    en_attente: 'Demande de report en cours',
    approuve: 'Report approuvé',
    refuse: 'Report refusé',
    a_confirmer: 'Nouveau créneau à confirmer',
    a_reprogrammer: 'Date à venir',
  },
};

export const en = {
  actions: 'Class session actions',
  declarerAbsence: 'Report an absence',
  titreAbsence: 'Report an absence for this day',
  date: 'Date',
  motif: 'Reason',
  confirmationAbsence: (date) => `All your time slots on ${date} will be blocked. The school office will be notified.`,
  absenceEnvoyee: (date) => `Absence reported for ${date}.`,
  erreurAbsence: 'The absence wasn’t confirmed. Check your schedule for that day before trying again.',
  demanderReport: 'Request rescheduling',
  nouveauCreneau: 'New time slot',
  aucunCreneau: 'No time slots are available.',
  confirmationReport: 'The class keeps its time until the request is approved.',
  envoyerDemande: 'Send request',
  reportEnvoyee: 'Rescheduling request sent.',
  erreurReport: 'The rescheduling request wasn’t confirmed.',
  erreurCreneaux: 'Available time slots couldn’t be displayed. Try again.',
  motifRequis: 'Enter a reason.',
  reessayer: 'Try again',
  retour: 'Back',
  chargement: 'Loading…',
  horsLigne: 'No connection. Try again when you’re online.',
  ecrireGroupe: 'Write to the group',
  prevenirRetard: 'Tell the group you’ll be late',
  heureArrivee: 'Expected arrival time',
  heureRequise: 'Enter your expected arrival time.',
  titreRetard: (cours) => `Late: ${cours}`,
  corpsRetard: (heure, debut) => `I’ll arrive around ${heure} for the ${debut} class. Please wait for me.`,
  etats: {
    en_attente: 'Rescheduling request pending',
    approuve: 'Rescheduling approved',
    refuse: 'Rescheduling declined',
    a_confirmer: 'New time slot to confirm',
    a_reprogrammer: 'Date to be set',
  },
};
