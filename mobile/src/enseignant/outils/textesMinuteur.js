// Rôle : textes du minuteur et de sa notification, en français et en anglais.
const fr = {
  titre: 'Minuteur',
  heures: 'Heures',
  minutes: 'Minutes',
  secondes: 'Secondes',
  uniteHeures: (n) => (n < 2 ? 'heure' : 'heures'),
  uniteMinutes: (n) => (n < 2 ? 'minute' : 'minutes'),
  description: 'Description',
  recents: 'Récents',
  effacer: 'Effacer',
  effacerRecents: 'Effacer les récents',
  lancerRecent: (nom) => `Démarrer ${nom}`,
  demarrer: 'Démarrer',
  pause: 'Pause',
  enPause: 'En pause',
  reprendre: 'Reprendre',
  annuler: 'Annuler',
  recommencer: 'Recommencer',
  termine: 'Minuteur terminé',
  reste: (duree) => `Temps restant : ${duree}`,
  fin: (heure) => `Fin à ${heure}`,
  tropCourt: 'Choisissez au moins 10 secondes.',
  refusee: 'Pour être prévenu même écran verrouillé, autorisez les notifications dans les réglages du téléphone.',
  indisponible: 'Gardez l’application ouverte pour être prévenu. Ce téléphone ne peut pas afficher l’alerte.',
};

const en = {
  titre: 'Timer',
  heures: 'Hours',
  minutes: 'Minutes',
  secondes: 'Seconds',
  uniteHeures: (n) => (n === 1 ? 'hour' : 'hours'),
  uniteMinutes: (n) => (n === 1 ? 'minute' : 'minutes'),
  description: 'Label',
  recents: 'Recents',
  effacer: 'Clear',
  effacerRecents: 'Clear recents',
  lancerRecent: (nom) => `Start ${nom}`,
  demarrer: 'Start',
  pause: 'Pause',
  enPause: 'Paused',
  reprendre: 'Resume',
  annuler: 'Cancel',
  recommencer: 'Start over',
  termine: 'Timer has ended',
  reste: (duree) => `Time left: ${duree}`,
  fin: (heure) => `Ends at ${heure}`,
  tropCourt: 'Choose at least 10 seconds.',
  refusee: 'To get an alert while the screen is locked, allow notifications in your phone settings.',
  indisponible: 'Keep the app open to get an alert. This phone cannot show it otherwise.',
};

/** « 1 h 5 min 30 s » : les parts nulles ne se disent pas */
export const direDuree = (secondes) => [[Math.floor(secondes / 3600), 'h'], [Math.floor(secondes / 60) % 60, 'min'], [secondes % 60, 's']]
  .filter(([n]) => n > 0).map(([n, unite]) => `${n} ${unite}`).join(' ');

export const textesMinuteur = (langue) => langue?.startsWith('en') ? en : fr;
