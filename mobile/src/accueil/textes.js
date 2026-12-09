// Rôle : phrases des blocs « À venir » et « Annonces » de l'accueil (démo du 9 déc.). Français, puis anglais sur le même sens.
/** Choisit le paquet selon la langue de l'écran. */
export const textesAccueil = (langue) => ((langue || '').startsWith('en') ? en : fr);

const fr = {
  ensuite: 'Ensuite',
  aVenir: 'À venir',
  annonces: 'Annonces',
  toutVoir: 'Tout voir',
  nonLue: 'Non lue',
  jusquAu: 'Jusqu’au {{date}}',
  types: { evenement: 'Événement', examen: 'Examen', ferie: 'Jour férié', vacances: 'Vacances', stage: 'Stage', ramadan: 'Ramadan', autre: 'Pas de cours ce jour-là' },
  calendrier: 'Calendrier de l’année',
};

const en = {
  ensuite: 'Next',
  aVenir: 'Coming up',
  annonces: 'Announcements',
  toutVoir: 'See all',
  nonLue: 'Unread',
  jusquAu: 'Until {{date}}',
  types: { evenement: 'Event', examen: 'Exam', ferie: 'Public holiday', vacances: 'Holidays', stage: 'Internship', ramadan: 'Ramadan', autre: 'No classes that day' },
  calendrier: 'Academic calendar',
};
