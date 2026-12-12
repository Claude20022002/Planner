// Rôle : textes de « Mes cours et supports » (liste et espace d'un cours), français et anglais, comme etudes/textes.js (conception, § 12).

/** Le paquet de la langue de l'écran */
export const textesCours = (langue) => ((langue || '').startsWith('en') ? en.cours : fr.cours);

export const fr = {
  cours: {
    titre: 'Mes cours',
    chargement: 'Chargement de vos cours…',
    echec: 'Vos cours n’ont pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
    reessayer: 'Réessayer',
    horsLigne: 'Pas de connexion au serveur. Dernière mise à jour à {{heure}}.',
    vide: 'Aucun cours pour le moment. Un cours apparaît ici dès que votre enseignant y publie un support ou ouvre les questions de la classe.',
    actualiser: 'Actualiser',
    nouveau: 'Nouveau',
    carte: '{{nom}}, nouveautés depuis votre dernière visite',
    parties: { liste: 'Parties du cours', flux: 'Flux', supports: 'Supports', questions: 'Questions' },
    espace: {
      chargement: 'Chargement du cours…',
      echec: 'Ce cours n’a pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
      introuvable: 'Ce cours n’est pas dans votre liste. Revenez à vos cours pour l’ouvrir.',
    },
    flux: {
      support: 'Nouveau support',
      lien: 'Nouveau lien',
      document: 'Ajouté à la Bibliothèque',
      le: '{{genre}}, {{date}}',
      vide: 'Rien de nouveau dans ce cours ces 30 derniers jours.',
      voirSupports: 'Voir les supports',
      annonces: 'Les annonces de vos enseignants sont dans Alertes.',
      ouvrirAlertes: 'Ouvrir les alertes',
    },
    supports: {
      vide: 'Aucun support publié pour ce cours pour le moment.',
      lien: 'Lien',
      bibliotheque: 'De la Bibliothèque',
      types: { cours: 'Cours', td: 'TD', tp: 'TP', entrainement: 'Annales et exercices' },
      indisponible: 'Ce document n’est pas encore disponible dans l’application. Demandez-le à votre enseignant, ou ouvrez-le sur le site.',
      horsLigne: 'Hors connexion : ce support s’ouvrira quand le réseau revient.',
      retire: 'Ce support a été retiré.',
      ouvrirBibliotheque: 'Ouvrir la Bibliothèque',
      horsLigne: 'Hors connexion : ce document s’ouvrira quand le réseau reviendra.',
      retire: 'Ce document a été retiré.',
      ouvrirBibliotheque: 'Ouvrir la Bibliothèque',
    },
    questions: {
      titre: 'Questions de la classe',
      aide: 'Posez une question à vos enseignants. Lisez les réponses.',
      aideGroupe: 'Groupe {{groupe}}',
    },
  },
};

export const en = {
  cours: {
    titre: 'My courses',
    chargement: 'Loading your courses…',
    echec: 'Your courses could not be loaded. Check your connection, then try again.',
    reessayer: 'Try again',
    horsLigne: 'No connection to the server. Last updated at {{heure}}.',
    vide: 'No courses yet. A course appears here as soon as your teacher publishes material in it or opens class questions.',
    actualiser: 'Refresh',
    nouveau: 'New',
    carte: '{{nom}}, new since your last visit',
    parties: { liste: 'Course sections', flux: 'Stream', supports: 'Materials', questions: 'Questions' },
    espace: {
      chargement: 'Loading the course…',
      echec: 'This course could not be loaded. Check your connection, then try again.',
      introuvable: 'This course is not in your list. Go back to your courses to open it.',
    },
    flux: {
      support: 'New material',
      lien: 'New link',
      document: 'Added to the Library',
      le: '{{genre}}, {{date}}',
      vide: 'Nothing new in this course in the last 30 days.',
      voirSupports: 'See the materials',
      annonces: 'Announcements from your teachers are in Alerts.',
      ouvrirAlertes: 'Open alerts',
    },
    supports: {
      vide: 'No material published for this course yet.',
      lien: 'Link',
      bibliotheque: 'From the Library',
      types: { cours: 'Lectures', td: 'Tutorials', tp: 'Practicals', entrainement: 'Past exams and exercises' },
      indisponible: 'This document is not available in the app yet. Ask your teacher for it, or open it on the website.',
      horsLigne: 'No connection: this material will open when you are back online.',
      retire: 'This material was removed.',
      ouvrirBibliotheque: 'Open the Library',
      horsLigne: 'No connection: this document will open when you are back online.',
      retire: 'This document has been removed.',
      ouvrirBibliotheque: 'Open the Library',
    },
    questions: {
      titre: 'Class questions',
      aide: 'Ask your teachers a question. Read the answers.',
      aideGroupe: 'Group {{groupe}}',
    },
  },
};
