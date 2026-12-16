// Rôle : textes de « Mes cours et supports » (liste et espace d'un cours), français et anglais, comme etudes/textes.js (conception, § 12).

/** Le paquet de la langue de l'écran */
export const textesCours = (langue) => ((langue || '').startsWith('en') ? en.cours : fr.cours);

const formaterNombre = (nombre, langue) => nombre.toLocaleString(langue);

export const fr = {
  cours: {
    titre: 'Mes cours',
    chargement: 'Chargement de vos cours…',
    echec: 'Vos cours n’ont pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
    reessayer: 'Réessayer',
    horsLigne: 'Hors connexion : liste mise à jour à {{heure}}.',
    vide: 'Aucun cours pour le moment. Un cours apparaît ici dès que votre enseignant y publie un support ou ouvre les questions de la classe.',
    actualiser: 'Actualiser',
    nouveau: 'Nouveau',
    carte: '{{nom}}, nouveautés depuis votre dernière visite',
    resume: ({ nombre, auteurs }) => [
      `${formaterNombre(nombre, 'fr')} support${nombre > 1 ? 's' : ''}`,
      auteurs.length ? `Dépôts de ${auteurs.join(', ')}` : '',
    ].filter(Boolean).join(' · '),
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
      vide: 'Aucun support publié pour ce cours.',
      lien: 'Lien',
      document: 'Document',
      video: 'Vidéo',
      groupes: { documents: 'Documents', liens: 'Liens', videos: 'Vidéos' },
      surTelephone: 'Sur le téléphone',
      bibliotheque: 'De la Bibliothèque',
      types: { cours: 'Cours', td: 'TD', tp: 'TP', entrainement: 'Annales et exercices' },
      indisponible: 'Ce document n’est pas encore disponible dans l’application. Demandez-le à votre enseignant, ou ouvrez-le sur le site.',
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
    horsLigne: 'Offline: list updated at {{heure}}.',
    vide: 'No courses yet. A course appears here as soon as your teacher publishes material in it or opens class questions.',
    actualiser: 'Refresh',
    nouveau: 'New',
    carte: '{{nom}}, new since your last visit',
    resume: ({ nombre, auteurs }) => [
      `${formaterNombre(nombre, 'en')} ${nombre === 1 ? 'material' : 'materials'}`,
      auteurs.length ? `Uploaded by ${auteurs.join(', ')}` : '',
    ].filter(Boolean).join(' · '),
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
      vide: 'No materials published for this course.',
      lien: 'Link',
      document: 'Document',
      video: 'Video',
      groupes: { documents: 'Documents', liens: 'Links', videos: 'Videos' },
      surTelephone: 'On this phone',
      bibliotheque: 'From the Library',
      types: { cours: 'Lectures', td: 'Tutorials', tp: 'Practicals', entrainement: 'Past exams and exercises' },
      indisponible: 'This document is not available in the app yet. Ask your teacher for it, or open it on the website.',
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
