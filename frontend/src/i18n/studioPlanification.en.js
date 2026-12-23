/** Planning studio texts (EDT-09 E2, read-only screens). Same keys as the French file. */
export default {
  titre: 'Planning studio',
  menu: 'Planning studio',
  zones: { bandeau: 'Week shown', grille: 'Week grid' },
  vue: {
    type: 'Show',
    groupe: 'Group',
    enseignant: 'Teacher',
    salle: 'Room',
    entite: 'Group, teacher or room',
    aucune: 'Nothing to choose',
  },
  semaine: {
    du: 'Week of {{date}}',
    precedente: 'Previous week',
    suivante: 'Next week',
  },
  etats: {
    premiere: 'Choose a group to see its week. You can then choose its teachers and rooms.',
    chargement: 'Reading the week',
    vide: 'No sessions this week.',
    erreur: 'The week could not be read.',
    introuvable: 'This group, teacher or room does not exist, or is outside your scope.',
    interdit: 'Your account cannot read timetables.',
    reessayer: 'Try again',
  },
  annonce: {
    chargee: 'Week of {{date}} · sessions: {{nombre}}.',
    case: '{{jour}}, {{heures}}: {{verdict}}',
  },
  verdict: {
    possible: 'Free',
    possible_mais: 'Possible, but',
    impossible: 'Not possible',
    actuel: 'Current slot',
    calcul: 'Checking…',
  },
  grille: {
    aide: 'Press Enter or click to choose a session: each cell then says whether it can go there. Escape goes back to the sessions.',
    jour: '{{jour}} {{date}}',
    heures: '{{debut}} – {{fin}}',
    caseVide: 'Free',
    seances: 'Sessions: {{nombre}}',
    pasDeCreneau: 'No slot',
  },
  seance: {
    sansSalle: 'No room',
    choisie: 'chosen session',
    statut: {
      planifie: 'Planned',
      confirme: 'Confirmed',
      realise: 'Held',
      annule: 'Cancelled',
      reporte: 'Postponed',
      a_reprogrammer: 'To reschedule',
    },
  },
};
