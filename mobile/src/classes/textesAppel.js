// Rôle : textes de la ligne « Appel » d'une classe (MOB-30, avenant 1) ; français, puis anglais sur le même sens.

export const fr = {
  titre: 'Appel',
  aujourdhui: (horaire) => `Aujourd’hui ${horaire}`,
  plusieurs: (n) => `${n} séances aujourd’hui`,
  prochaine: (quand) => `Prochaine séance le ${quand}`,
  aucune: (jours) => `Aucune séance dans les ${jours} prochains jours`,
  sansDroit: 'Vous ne faites pas l’appel de la séance d’aujourd’hui',
  illisible: 'Les séances n’ont pas pu se charger. Touchez pour réessayer.',
  choisir: 'Quelle séance ?',
  seance: (horaire, salle) => [horaire, salle].filter(Boolean).join(', '),
};

export const en = {
  titre: 'Attendance',
  aujourdhui: (horaire) => `Today ${horaire}`,
  plusieurs: (n) => `${n} classes today`,
  prochaine: (quand) => `Next class on ${quand}`,
  aucune: (jours) => `No class in the next ${jours} days`,
  sansDroit: 'You do not take attendance for today’s class',
  illisible: 'The classes could not be loaded. Tap to try again.',
  choisir: 'Which class?',
  seance: (horaire, salle) => [horaire, salle].filter(Boolean).join(', '),
};

/** Le paquet de la langue de l'écran */
export const textesAppel = (langue) => ((langue || '').startsWith('en') ? en : fr);
