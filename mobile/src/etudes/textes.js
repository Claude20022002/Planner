/**
 * Textes de l'espace Études (absences, examens, calendrier, salle), fondus dans
 * l'espace « app » par i18n.js au rendez-vous 1. Français et anglais.
 */
/** Choisit le paquet selon la langue de l’écran. */
export const textesEtudes = (langue) => ((langue || '').startsWith('en') ? en.etudes : fr.etudes);
/** Remplace `{{cle}}` dans un modèle. */
export const remplir = (modele, vars = {}) =>
  String(modele ?? '').replace(/\{\{(\w+)\}\}/g, (_, cle) => (vars[cle] != null ? String(vars[cle]) : ''));
export const fr = {
  etudes: {
    titre: 'Études',
    absences: {
      titre: 'Absences',
      vide: 'Aucune absence sur la période.',
      taux: 'Taux d’absence',
      depuis: 'Absences depuis le {{date}}',
      parCours: 'Par cours',
      parMois: 'Par mois',
      moisInconnu: 'Date inconnue',
      seance: 'Séance',
      chargement: 'Chargement des absences…',
      echec: 'Impossible de charger les absences.',
      reessayer: 'Réessayer',
      horsLigne: 'Hors ligne. Dernière mise à jour : {{heure}}.',
    },
    examens: {
      titre: 'Mes examens',
      vide: 'Aucun examen publié pour le moment.',
      aVenir: 'À venir',
      passes: 'Passés',
      salle: 'Salle',
      salles: 'Salles',
      cours: 'Cours',
      chargement: 'Chargement des examens…',
      echec: 'Impossible de charger les examens.',
      reessayer: 'Réessayer',
      horsLigne: 'Hors ligne. Dernière mise à jour : {{heure}}.',
      place: 'Place',
      heureConvocation: 'Convocation à {{heure}}',
    },
    calendrier: {
      titre: 'Calendrier de l’année',
      vide: 'Aucun événement sur cette année.',
      vacances: 'Vacances',
      feries: 'Jours fériés',
      examens: 'Périodes d’examens',
      semestres: 'Semestres',
      autres: 'Autres',
      chargement: 'Chargement du calendrier…',
      echec: 'Impossible de charger le calendrier.',
      reessayer: 'Réessayer',
      horsLigne: 'Hors ligne. Dernière mise à jour : {{heure}}.',
    },
    salle: {
      titre: 'Où est la salle ?',
      batiment: 'Bâtiment',
      etage: 'Étage',
      etageN: 'Étage {{n}}',
      inconnu: 'Lieu non indiqué',
      campus: 'Campus',
    },
  },
};
export const en = {
  etudes: {
    titre: 'Studies',
    absences: {
      titre: 'Absences',
      vide: 'No absences in this period.',
      taux: 'Absence rate',
      depuis: 'Absences since {{date}}',
      parCours: 'By course',
      parMois: 'By month',
      moisInconnu: 'Unknown date',
      seance: 'Session',
      chargement: 'Loading absences…',
      echec: 'Could not load absences.',
      reessayer: 'Try again',
      horsLigne: 'Offline. Last updated: {{heure}}.',
    },
    examens: {
      titre: 'My exams',
      vide: 'No published exams yet.',
      aVenir: 'Upcoming',
      passes: 'Past',
      salle: 'Room',
      salles: 'Rooms',
      cours: 'Course',
      chargement: 'Loading exams…',
      echec: 'Could not load exams.',
      reessayer: 'Try again',
      horsLigne: 'Offline. Last updated: {{heure}}.',
      place: 'Seat',
      heureConvocation: 'Summons at {{heure}}',
    },
    calendrier: {
      titre: 'Year calendar',
      vide: 'No events for this year.',
      vacances: 'Holidays',
      feries: 'Public holidays',
      examens: 'Exam periods',
      semestres: 'Terms',
      autres: 'Other',
      chargement: 'Loading calendar…',
      echec: 'Could not load the calendar.',
      reessayer: 'Try again',
      horsLigne: 'Offline. Last updated: {{heure}}.',
    },
    salle: {
      titre: 'Where is the room?',
      batiment: 'Building',
      etage: 'Floor',
      etageN: 'Floor {{n}}',
      inconnu: 'Location not provided',
      campus: 'Campus',
    },
  },
};
