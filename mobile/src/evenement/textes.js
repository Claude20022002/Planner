// Rôle : phrases de l'écran Événement (démo du 9 déc.). Français, puis anglais sur le même sens.
/** Choisit le paquet selon la langue de l'écran. */
export const textesEvenement = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  titre: 'Événement',
  introuvable: 'Cet événement n’existe plus ou ne vous est pas destiné.',
  erreur: 'Cet événement n’a pas pu s’afficher. Réessayez.',
  horsLigne: 'Hors connexion : cet événement s’affichera quand le réseau revient.',
  quand: 'Quand',
  lieu: 'Où',
  programme: 'Au programme',
  deA: 'De {{debut}} à {{fin}}',
  aPartirDe: 'À partir de {{debut}}',
  toutLaJournee: 'Toute la journée',
  dateAConfirmer: 'Date à confirmer',
  sInscrire: 'S’inscrire',
  sInscrireAide: 'Ouvre le formulaire d’inscription dans le navigateur.',
  limite: 'Inscription jusqu’au {{date}}',
  close: 'Inscriptions closes depuis le {{date}}',
  pasDeCours: 'Pas de cours ce jour-là',
  types: { evenement: 'Événement', examen: 'Examen', ferie: 'Jour férié', vacances: 'Vacances', stage: 'Stage', ramadan: 'Ramadan', autre: 'Journée banalisée' },
};

const en = {
  titre: 'Event',
  introuvable: 'This event no longer exists or is not meant for you.',
  erreur: 'This event could not be shown. Try again.',
  horsLigne: 'No connection: this event will show when you are back online.',
  quand: 'When',
  lieu: 'Where',
  programme: 'Programme',
  deA: 'From {{debut}} to {{fin}}',
  aPartirDe: 'From {{debut}}',
  toutLaJournee: 'All day',
  dateAConfirmer: 'Date to be confirmed',
  sInscrire: 'Register',
  sInscrireAide: 'Opens the registration form in the browser.',
  limite: 'Register by {{date}}',
  close: 'Registration closed on {{date}}',
  pasDeCours: 'No classes that day',
  types: { evenement: 'Event', examen: 'Exam', ferie: 'Public holiday', vacances: 'Holidays', stage: 'Internship', ramadan: 'Ramadan', autre: 'No-class day' },
};
