// Rôle : textes de « Mes cours et supports » (liste et espace d'un cours), français et anglais, comme etudes/textes.js (conception, § 12).

/** Le paquet de la langue de l'écran */
export const textesCours = (langue) => ((langue || '').startsWith('en') ? en.cours : fr.cours);

const formaterNombre = (nombre, langue) => nombre.toLocaleString(langue);

function resumerAuteurs(auteurs, langue) {
  const [premier, deuxieme] = auteurs;
  if (auteurs.length < 2) return premier;
  const conjonction = langue === 'fr' ? 'et' : 'and';
  if (auteurs.length === 2) return `${premier} ${conjonction} ${deuxieme}`;
  const nombre = formaterNombre(auteurs.length - 1, langue);
  const autres = langue === 'fr' ? 'autres' : 'others';
  return `${premier} ${conjonction} ${nombre} ${autres}`;
}

export const fr = {
  cours: {
    titre: 'Mes cours',
    chargement: 'Ouverture de vos cours…',
    echec: 'Vos cours n’ont pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
    reessayer: 'Réessayer',
    horsLigne: 'Vous voyez la copie enregistrée à {{heure}}. Revenez en ligne pour actualiser vos cours.',
    vide: 'Vos cours apparaissent dès que l’école publie votre emploi du temps.',
    actualiser: 'Actualiser',
    nouveau: 'Nouveau',
    carte: '{{nom}}, nouveautés depuis votre dernière visite',
    resume: ({ nombre, auteurs }) => [
      `${formaterNombre(nombre, 'fr')} support${nombre > 1 ? 's' : ''}`,
      resumerAuteurs(auteurs, 'fr'),
    ].filter(Boolean).join(' · '),
    parties: { liste: 'Parties du cours', flux: 'Flux', supports: 'Supports de cours', questions: 'Questions', aPropos: 'À propos' },
    entete: {
      enseignant: '{{noms}}',
      seance: '{{jour}}, {{heure}}, {{salle}}',
      seanceSansSalle: '{{jour}}, {{heure}}',
      supports: '{{nombre}} support',
      supportsPluriel: '{{nombre}} supports',
      questions: '{{nombre}} question ouverte',
      questionsPluriel: '{{nombre}} questions ouvertes',
    },
    aPropos: {
      sansFiche: '{{nom}} n’a pas encore rempli sa fiche.',
      ecrire: 'Écrire',
      linkedin: 'LinkedIn',
      site: 'Site',
      cv: 'CV',
      cvHorsLigne: 'Vous êtes hors ligne. Revenez en ligne pour télécharger le CV.',
      cvAbsent: 'Ce CV n’est plus disponible.',
      cvEchec: 'Le CV n’a pas pu être téléchargé. Réessayez.',
      bureau: 'Bureau',
      horaires: 'Heures de réception',
      seances: 'Prochaines séances',
      aucuneSeance: 'Aucune séance à venir n’est publiée pour ce cours.',
      aucunEnseignant: 'Aucun enseignant n’est indiqué pour ce cours.',
    },
    espace: {
      chargement: 'Ouverture du cours…',
      echec: 'Ce cours n’a pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
      introuvable: 'Ce cours n’est pas dans votre liste. Revenez à Mes cours pour choisir un cours.',
    },
    flux: {
      support: 'Nouveau support de cours',
      lien: 'Nouveau lien',
      document: 'Ajouté à la Bibliothèque',
      annonce: 'Annonce',
      le: '{{genre}}, {{date}}',
      vide: 'Aucun nouvel élément ces 30 derniers jours. Les nouveautés apparaissent ici à leur arrivée.',
      voirSupports: 'Voir les supports de cours',
    },
    supports: {
      vide: 'Votre enseignant n’a pas encore partagé de supports pour ce cours. Ils apparaîtront ici dès leur mise à disposition.',
      lien: 'Lien',
      document: 'Document',
      video: 'Vidéo',
      groupes: { documents: 'Documents', liens: 'Liens', videos: 'Vidéos' },
      surTelephone: 'Sur le téléphone',
      bibliotheque: 'De la Bibliothèque',
      types: { cours: 'Cours', td: 'TD', tp: 'TP', entrainement: 'Annales et exercices' },
      indisponible: 'Ce support ne s’ouvre pas dans l’application. Ouvrez-le sur le site, ou demandez-le à votre enseignant.',
      horsLigne: 'Vous êtes hors ligne. Revenez en ligne, puis réessayez d’ouvrir ce support.',
      retire: 'Ce support n’est plus disponible. Ouvrez la Bibliothèque pour chercher un autre document.',
      ouvrirBibliotheque: 'Ouvrir la Bibliothèque',
    },
    questions: {
      titre: 'Questions de la classe',
      aide: 'Posez vos questions à vos enseignants et consultez leurs réponses.',
      aideGroupe: 'Groupe {{groupe}}',
    },
  },
};

export const en = {
  cours: {
    titre: 'My courses',
    chargement: 'Opening your courses…',
    echec: 'Your courses couldn’t be displayed. Check your connection, then try again.',
    reessayer: 'Try again',
    horsLigne: 'You’re viewing the copy saved at {{heure}}. Go online to refresh your courses.',
    vide: 'Your courses appear as soon as the school publishes your timetable.',
    actualiser: 'Refresh',
    nouveau: 'New',
    carte: '{{nom}}, new since your last visit',
    resume: ({ nombre, auteurs }) => [
      `${formaterNombre(nombre, 'en')} ${nombre === 1 ? 'material' : 'materials'}`,
      resumerAuteurs(auteurs, 'en'),
    ].filter(Boolean).join(' · '),
    parties: { liste: 'Course sections', flux: 'Stream', supports: 'Course materials', questions: 'Questions', aPropos: 'About' },
    entete: {
      enseignant: '{{noms}}',
      seance: '{{jour}}, {{heure}}, {{salle}}',
      seanceSansSalle: '{{jour}}, {{heure}}',
      supports: '{{nombre}} material',
      supportsPluriel: '{{nombre}} materials',
      questions: '{{nombre}} open question',
      questionsPluriel: '{{nombre}} open questions',
    },
    aPropos: {
      sansFiche: '{{nom}} has not filled in their card yet.',
      ecrire: 'Email',
      linkedin: 'LinkedIn',
      site: 'Website',
      cv: 'CV',
      cvHorsLigne: 'You’re offline. Go online to download the CV.',
      cvAbsent: 'This CV is no longer available.',
      cvEchec: 'The CV couldn’t be downloaded. Try again.',
      bureau: 'Office',
      horaires: 'Office hours',
      seances: 'Next sessions',
      aucuneSeance: 'No upcoming session is published for this course.',
      aucunEnseignant: 'No teacher is listed for this course.',
    },
    espace: {
      chargement: 'Opening the course…',
      echec: 'This course couldn’t be displayed. Check your connection, then try again.',
      introuvable: 'This course isn’t in your list. Go back to My courses to choose a course.',
    },
    flux: {
      support: 'New course material',
      lien: 'New link',
      document: 'Added to the Library',
      annonce: 'Announcement',
      le: '{{genre}}, {{date}}',
      vide: 'There have been no updates in the past 30 days. New items appear here as they’re added.',
      voirSupports: 'See course materials',
    },
    supports: {
      vide: 'Your teacher hasn’t shared any materials for this course yet. They’ll appear here when available.',
      lien: 'Link',
      document: 'Document',
      video: 'Video',
      groupes: { documents: 'Documents', liens: 'Links', videos: 'Videos' },
      surTelephone: 'On this phone',
      bibliotheque: 'From the Library',
      types: { cours: 'Lectures', td: 'Tutorials', tp: 'Labs', entrainement: 'Past exams and exercises' },
      indisponible: 'This material can’t be opened in the app. Open it on the website, or ask your teacher for it.',
      horsLigne: 'You’re offline. Go online, then try opening this material again.',
      retire: 'This material is no longer available. Open the Library to look for another document.',
      ouvrirBibliotheque: 'Open the Library',
    },
    questions: {
      titre: 'Class questions',
      aide: 'Ask your teachers questions and read their replies.',
      aideGroupe: 'Group {{groupe}}',
    },
  },
};
