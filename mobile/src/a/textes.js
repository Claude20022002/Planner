import i18n from '../i18n';

/**
 * Textes propres à la version A (plan mob-version-a.md, question 16), dans l'espace « a » de la
 * traduction : t('a.moment.enCours'). Ajoutés à l'import de ce fichier, sans toucher à i18n.js ;
 * français et anglais comme le reste de l'application, l'arabe suivra quand le socle l'ajoutera.
 * Les textes communs (statuts, board, app) restent ceux de i18n.js.
 */

export const fr = {
  onglets: { maintenant: 'Maintenant', cours: 'Mes cours', moi: 'Moi' },
  entete: {
    scanner: 'Scanner',
    nouveautes: 'Nouveautés',
    nouveautesNombre_one: 'Nouveautés : {{count}} non lue',
    nouveautesNombre_other: 'Nouveautés : {{count}} non lues',
  },
  moment: {
    enCours: 'En cours',
    jusqua: 'jusqu’à {{heure}}',
    scannerPresence: 'Scanner la présence',
    prochain: 'Prochain cours',
    dans: 'dans',
    minutes: 'min',
    dansMinutes_one: 'dans {{count}} minute',
    dansMinutes_other: 'dans {{count}} minutes',
    aHeure: 'à {{heure}}',
    voirSeance: 'Voir la séance',
    devoir: 'Devoir à rendre',
    heures: 'h',
    dansHeuresLong_one: 'dans {{count}} heure',
    dansHeuresLong_other: 'dans {{count}} heures',
    ouvrirDevoir: 'Ouvrir le devoir',
    nouveautes_one: 'nouveauté',
    nouveautes_other: 'nouveautés',
    lire: 'Lire',
    finiAujourdhui: 'Plus de cours aujourd’hui',
    prochainJour: 'Prochain cours : {{jour}}',
    rien: 'Aucun cours prévu',
    rienTexte: 'Rien dans votre emploi du temps pour les jours à venir.',
  },
  seance: {
    termine: 'terminé',
    enCours: 'en cours',
    reporte: 'déplacé',
    annule: 'annulé',
    aReprogrammer: 'à reprogrammer',
    aDistance: 'à distance',
    salle: 'salle {{salle}}',
    avant: 'avant : {{date}}',
  },
  jours: {
    precedente: 'Semaine précédente',
    suivante: 'Semaine suivante',
    aujourdhui: 'aujourd’hui',
    choisi: 'jour affiché',
  },
  fil: {
    vide: 'Aucun cours ce jour-là.',
    jourSuivant: 'Voir le jour suivant',
    examen: 'Examen',
    evenement: 'À noter',
  },
  etats: {
    chargement: 'Chargement',
    erreur: 'Impossible de charger votre journée. Vérifiez la connexion.',
    reessayer: 'Réessayer',
    horsLigne: 'Gardé sur ce téléphone, mis à jour à {{heure}}',
    misAJour: 'Mis à jour à {{heure}}',
  },
};

export const en = {
  onglets: { maintenant: 'Now', cours: 'My courses', moi: 'Me' },
  entete: {
    scanner: 'Scan',
    nouveautes: 'News',
    nouveautesNombre_one: 'News: {{count}} unread',
    nouveautesNombre_other: 'News: {{count}} unread',
  },
  moment: {
    enCours: 'Now on',
    jusqua: 'until {{heure}}',
    scannerPresence: 'Scan attendance',
    prochain: 'Next class',
    dans: 'in',
    minutes: 'min',
    dansMinutes_one: 'in {{count}} minute',
    dansMinutes_other: 'in {{count}} minutes',
    aHeure: 'at {{heure}}',
    voirSeance: 'See the class',
    devoir: 'Assignment due',
    heures: 'h',
    dansHeuresLong_one: 'in {{count}} hour',
    dansHeuresLong_other: 'in {{count}} hours',
    ouvrirDevoir: 'Open the assignment',
    nouveautes_one: 'new item',
    nouveautes_other: 'new items',
    lire: 'Read',
    finiAujourdhui: 'No more classes today',
    prochainJour: 'Next class: {{jour}}',
    rien: 'No classes scheduled',
    rienTexte: 'Nothing in your timetable for the coming days.',
  },
  seance: {
    termine: 'over',
    enCours: 'now on',
    reporte: 'moved',
    annule: 'cancelled',
    aReprogrammer: 'to be rescheduled',
    aDistance: 'remote',
    salle: 'room {{salle}}',
    avant: 'was: {{date}}',
  },
  jours: {
    precedente: 'Previous week',
    suivante: 'Next week',
    aujourdhui: 'today',
    choisi: 'day shown',
  },
  fil: {
    vide: 'No classes that day.',
    jourSuivant: 'See the next day',
    examen: 'Exam',
    evenement: 'Note',
  },
  etats: {
    chargement: 'Loading',
    erreur: 'Your day could not be loaded. Check the connection.',
    reessayer: 'Try again',
    horsLigne: 'Kept on this phone, updated at {{heure}}',
    misAJour: 'Updated at {{heure}}',
  },
};

i18n.addResourceBundle('fr', 'translation', { a: fr }, true, true);
i18n.addResourceBundle('en', 'translation', { a: en }, true, true);
