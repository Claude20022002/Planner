// Rôle : textes du minuteur et de sa notification, en français et en anglais.
const fr = {
  titre: 'Minuteur',
  heures: 'Heures',
  minutes: 'Minutes',
  secondes: 'Secondes',
  rapides: 'Durées rapides',
  rapide: (n) => `${n} min`,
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
  rapides: 'Preset times',
  rapide: (n) => `${n} min`,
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

export const textesMinuteur = (langue) => langue?.startsWith('en') ? en : fr;
