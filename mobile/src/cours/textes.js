// Rôle : textes de « Mes cours et supports » (liste et espace d'un cours), français et anglais, comme etudes/textes.js (conception, § 12).

import { remplir } from '../etudes/textes';

/** Le paquet de la langue de l'écran */
export const textesCours = (langue) => ((langue || '').startsWith('en') ? en.cours : fr.cours);

/** « 1 nouveau support », « 3 nouveaux supports » ; '' s'il n'y en a pas */
export const direNouveaux = (tx, nombre) => (nombre > 1 ? remplir(tx.nouveauxSupports, { nombre }) : nombre === 1 ? tx.nouveauSupport : '');

/** « 4 supports, dont 1 nouveau » */
export const direSupports = (tx, nombre, nouveaux = 0) => {
  const total = nombre > 1 ? remplir(tx.supports.nombrePluriel, { nombre }) : tx.supports.nombre;
  if (!nouveaux) return total;
  return remplir(nouveaux > 1 ? tx.supports.dontNouveaux : tx.supports.dontNouveau, { total, nombre: nouveaux });
};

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
    nouveauSupport: '1 nouveau support',
    nouveauxSupports: '{{nombre}} nouveaux supports',
    sansSeance: 'Sans séance prévue',
    prochaine: { titre: 'Prochaine séance', salle: 'Salle', aide: 'Ouvre la fiche de la séance' },
    aRendre: {
      titre: 'À rendre',
      projet: 'Projet : {{titre}}',
      avant: 'À rendre le {{date}}',
      enRetard: 'En retard, à rendre depuis le {{date}}',
      rendu: 'Rendu',
      renduEnRetard: 'Rendu en retard',
      note: 'Rendu, note : {{note}}/20',
      aide: 'Ouvre le devoir pour lire l’énoncé et rendre votre fichier',
    },
    annonces: 'Annonces',
    aPropos: {
      titre: 'Votre prof',
      titrePluriel: 'Vos profs',
      voirFiche: 'Voir sa fiche',
      biographie: 'Biographie',
      bureauReception: 'Bureau et réception',
      introuvable: 'Cette fiche n’est plus disponible. Revenez au cours.',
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
    },
    espace: {
      chargement: 'Ouverture du cours…',
      echec: 'Ce cours n’a pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
      introuvable: 'Ce cours n’est pas dans votre liste. Revenez à Mes cours pour choisir un cours.',
      vide: 'Votre enseignant n’a encore rien partagé dans ce cours.',
    },
    flux: {
      support: 'Nouveau support de cours',
      lien: 'Nouveau lien',
      document: 'Ajouté à la Bibliothèque',
      annonce: 'Annonce',
      le: '{{genre}}, {{date}}',
    },
    supports: {
      titre: 'Supports',
      tous: 'Voir tous les supports',
      nombre: '1 support',
      nombrePluriel: '{{nombre}} supports',
      dontNouveau: '{{total}}, dont 1 nouveau',
      dontNouveaux: '{{total}}, dont {{nombre}} nouveaux',
      vide: 'Ces supports ne sont plus disponibles. Revenez au cours.',
      lien: 'Lien',
      document: 'Document',
      video: 'Vidéo',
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
    nouveauSupport: '1 new material',
    nouveauxSupports: '{{nombre}} new materials',
    sansSeance: 'No session scheduled',
    prochaine: { titre: 'Next session', salle: 'Room', aide: 'Opens the session' },
    aRendre: {
      titre: 'To hand in',
      projet: 'Project: {{titre}}',
      avant: 'Due {{date}}',
      enRetard: 'Late, was due {{date}}',
      rendu: 'Handed in',
      renduEnRetard: 'Handed in late',
      note: 'Handed in, grade: {{note}}/20',
      aide: 'Opens the assignment to read the instructions and hand in your file',
    },
    annonces: 'Announcements',
    aPropos: {
      titre: 'Your teacher',
      titrePluriel: 'Your teachers',
      voirFiche: 'See their page',
      biographie: 'Biography',
      bureauReception: 'Office and office hours',
      introuvable: 'This page is no longer available. Go back to the course.',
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
    },
    espace: {
      chargement: 'Opening the course…',
      echec: 'This course couldn’t be displayed. Check your connection, then try again.',
      introuvable: 'This course isn’t in your list. Go back to My courses to choose a course.',
      vide: 'Your teacher hasn’t shared anything in this course yet.',
    },
    flux: {
      support: 'New course material',
      lien: 'New link',
      document: 'Added to the Library',
      annonce: 'Announcement',
      le: '{{genre}}, {{date}}',
    },
    supports: {
      titre: 'Materials',
      tous: 'See all materials',
      nombre: '1 material',
      nombrePluriel: '{{nombre}} materials',
      dontNouveau: '{{total}}, 1 new',
      dontNouveaux: '{{total}}, {{nombre}} new',
      vide: 'These materials are no longer available. Go back to the course.',
      lien: 'Link',
      document: 'Document',
      video: 'Video',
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
