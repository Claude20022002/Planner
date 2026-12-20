// Rôle : lectures d'affichage de l'appel hors ligne (MOB-08), communes à la liste et à l'écran de saisie.
import { deA, heure, jour, jourEtHeure } from '../../quand';

/** Le jour de la séance, écrit en toutes lettres au-dessus de la liste */
export const JOUR_LONG = { weekday: 'long', day: 'numeric', month: 'long' };

/** Une préparation qui ne s'ouvre pas se dit : coffre absent (version sans SQLCipher) ou échec de lecture */
export const etatCoffre = (erreur) =>
  /COFFRE_NON_CHIFFRE|CLE_INVALIDE/.test(String(erreur?.message)) ? 'indisponible' : 'echec';

/** Jour, créneau, salle et groupe d'une séance, sur une ligne */
export const detailSeance = (seance, langue) =>
  [jour(seance?.date, langue, JOUR_LONG), deA(seance?.heure_debut, seance?.heure_fin, langue), seance?.salle, seance?.groupe].filter(Boolean).join(' · ');

/** Heure courte d'un instant (millisecondes ou date ISO), dans la langue de l'écran */
export const heureDe = (instant, langue) => (instant ? heure(instant, langue) : '');

/** Échéance d'envoi, jour et heure */
export const echeanceDe = (instant, langue) => (instant ? jourEtHeure(instant, langue) : '');
