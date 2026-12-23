/**
 * Textes du studio de planification (EDT-09 E2, écrans en lecture). Mêmes clés en anglais et en arabe
 * (studioPlanification.test.js). Les raisons d'un créneau impossible sont dans planification/explications.
 */
export default {
  titre: 'Studio de planification',
  menu: 'Studio de planification',
  zones: { bandeau: 'Semaine affichée', grille: 'Grille de la semaine' },
  vue: {
    type: 'Afficher',
    groupe: 'Groupe',
    enseignant: 'Enseignant',
    salle: 'Salle',
    entite: 'Groupe, enseignant ou salle',
    aucune: 'Aucun choix possible',
  },
  semaine: {
    du: 'Semaine du {{date}}',
    precedente: 'Semaine précédente',
    suivante: 'Semaine suivante',
  },
  etats: {
    premiere: 'Choisissez un groupe pour voir sa semaine. Ses enseignants et ses salles se choisissent ensuite.',
    chargement: 'Lecture de la semaine',
    vide: 'Aucune séance cette semaine.',
    erreur: 'La semaine n’a pas pu être lue.',
    introuvable: 'Ce groupe, cet enseignant ou cette salle n’existe pas, ou n’est pas dans votre portée.',
    interdit: 'Votre compte ne peut pas lire les emplois du temps.',
    reessayer: 'Réessayer',
  },
  annonce: {
    chargee: 'Semaine du {{date}} · séances : {{nombre}}.',
    case: '{{jour}}, {{heures}} : {{verdict}}',
  },
  verdict: {
    possible: 'Libre',
    possible_mais: 'Possible, mais',
    impossible: 'Impossible',
    actuel: 'Créneau actuel',
    calcul: 'Vérification…',
  },
  grille: {
    aide: 'Entrée ou un clic choisit une séance : chaque case dit alors si elle peut y aller. Échap revient aux séances.',
    jour: '{{jour}} {{date}}',
    heures: '{{debut}} – {{fin}}',
    caseVide: 'Libre',
    seances: 'Séances : {{nombre}}',
    pasDeCreneau: 'Pas de créneau',
  },
  seance: {
    sansSalle: 'Sans salle',
    choisie: 'séance choisie',
    statut: {
      planifie: 'Planifiée',
      confirme: 'Confirmée',
      realise: 'Réalisée',
      annule: 'Annulée',
      reporte: 'Reportée',
      a_reprogrammer: 'À reprogrammer',
    },
  },
};
