// Rôle : textes de « Mes cours et supports » (liste, cours et « À faire »), français et anglais, comme etudes/textes.js (conception, § 12).

import { aujourdhui } from '../../../shared/dates.js';
import { remplir } from '../etudes/textes';
import { jour } from '../quand';

/** Le paquet de la langue de l'écran */
export const textesCours = (langue) => ((langue || '').startsWith('en') ? en.cours : fr.cours);

/** « 1 nouveau support », « 3 nouveaux supports » ; '' s'il n'y en a pas */
export const direNouveaux = (tx, nombre) => (nombre > 1 ? remplir(tx.nouveauxSupports, { nombre }) : nombre === 1 ? tx.nouveauSupport : '');

/** « Aucun devoir à rendre », « 1 devoir à rendre », « 3 devoirs à rendre, dont 1 en retard » */
export const direAFaire = (tx, { nombre, nombreEnRetard }) => {
  if (!nombre) return tx.aFaire.aucun;
  const total = nombre > 1 ? remplir(tx.aFaire.plusieurs, { nombre }) : tx.aFaire.un;
  if (!nombreEnRetard) return total;
  return nombre === 1 ? tx.aFaire.unEnRetard : remplir(tx.aFaire.dontRetard, { total, nombre: nombreEnRetard });
};

/** « aujourd’hui », sinon « 21 déc. » */
export const direJour = (date, tx, langue) => {
  if (!date || Number.isNaN(new Date(date).getTime())) return '';
  return aujourdhui(date) === aujourdhui() ? tx.aujourdhui : jour(date, langue);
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
    aujourdhui: 'aujourd’hui',
    prochaine: { titre: 'Prochaine séance', titreEtSalle: 'Prochaine séance, salle {{salle}}', aide: 'Ouvre la fiche de la séance' },
    aFaire: {
      titre: 'À faire',
      aide: 'Ouvre vos devoirs de tous les cours',
      aucun: 'Aucun devoir à rendre',
      un: '1 devoir à rendre',
      unEnRetard: '1 devoir à rendre, en retard',
      plusieurs: '{{nombre}} devoirs à rendre',
      dontRetard: '{{total}}, dont {{nombre}} en retard',
      enRetard: 'En retard',
      aRendre: 'À rendre',
      rendus: 'Rendus',
      vide: 'Aucun devoir pour le moment. Ils apparaissent ici dès qu’un prof en donne un.',
      chargement: 'Ouverture de vos devoirs…',
      echec: 'Vos devoirs n’ont pas pu s’afficher. Vérifiez votre connexion, puis réessayez.',
      horsLigne: 'Vous voyez la copie enregistrée à {{heure}}. Revenez en ligne pour actualiser vos devoirs.',
    },
    aRendre: {
      avant: 'À rendre le {{date}}',
      retardJusqua: 'En retard, dépôt ouvert jusqu’au {{date}}',
      retardOuvert: 'En retard, dépôt encore ouvert',
      ferme: 'Non rendu, dépôt fermé',
      rendu: 'Rendu',
      renduLe: 'Rendu le {{date}}',
      renduEnRetard: 'Rendu en retard',
      renduEnRetardLe: 'Rendu en retard le {{date}}',
      note: 'Rendu, note : {{note}}/20',
      valideSansNote: 'Rendu, validé sans note',
      aide: 'Ouvre le devoir pour lire l’énoncé et rendre votre fichier',
    },
    aPropos: {
      titre: 'Votre prof',
      role: 'Enseignant',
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
      vide: 'Votre prof n’a encore rien publié dans ce cours.',
      partiel: 'Une partie de ce cours n’a pas pu s’afficher.',
    },
    onglets: { libelle: 'Parties du cours', flux: 'Flux', travaux: 'Travaux et devoirs' },
    flux: {
      aVenir: 'À venir',
      publications: 'Publications',
      plusAnciennes: 'Voir les publications plus anciennes',
      devoir: 'Devoir : {{titre}}',
      support: 'Support : {{titre}}',
      lien: 'Lien : {{titre}}',
      annonce: 'Annonce : {{titre}}',
    },
    travaux: { vide: 'Aucun support ni devoir dans ce cours pour le moment.', devoirs: 'Devoirs', autres: 'Autres devoirs', projet: 'Projet du cours', projets: 'Projets du cours' },
    natures: { CM: 'Cours magistral', TD: 'Travaux dirigés', TP: 'Travaux pratiques', Projet: 'Projet' },
    supports: {
      lien: 'Lien',
      document: 'Document',
      video: 'Vidéo',
      surTelephone: 'Sur le téléphone',
      bibliotheque: 'Bibliothèque',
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
    aujourdhui: 'today',
    prochaine: { titre: 'Next session', titreEtSalle: 'Next session, room {{salle}}', aide: 'Opens the session' },
    aFaire: {
      titre: 'To do',
      aide: 'Opens your assignments from all courses',
      aucun: 'No assignment to hand in',
      un: '1 assignment to hand in',
      unEnRetard: '1 assignment to hand in, late',
      plusieurs: '{{nombre}} assignments to hand in',
      dontRetard: '{{total}}, {{nombre}} late',
      enRetard: 'Late',
      aRendre: 'To hand in',
      rendus: 'Handed in',
      vide: 'No assignments yet. They appear here as soon as a teacher sets one.',
      chargement: 'Opening your assignments…',
      echec: 'Your assignments couldn’t be displayed. Check your connection, then try again.',
      horsLigne: 'You’re viewing the copy saved at {{heure}}. Go online to refresh your assignments.',
    },
    aRendre: {
      avant: 'Due {{date}}',
      retardJusqua: 'Late, you can hand it in until {{date}}',
      retardOuvert: 'Late, you can still hand it in',
      ferme: 'Not handed in, submissions closed',
      rendu: 'Handed in',
      renduLe: 'Handed in on {{date}}',
      renduEnRetard: 'Handed in late',
      renduEnRetardLe: 'Handed in late on {{date}}',
      note: 'Handed in, grade: {{note}}/20',
      valideSansNote: 'Handed in, approved without a grade',
      aide: 'Opens the assignment to read the instructions and hand in your file',
    },
    aPropos: {
      titre: 'Your teacher',
      role: 'Teacher',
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
      vide: 'Your teacher hasn’t posted anything in this course yet.',
      partiel: 'Part of this course couldn’t be displayed.',
    },
    onglets: { libelle: 'Course sections', flux: 'Stream', travaux: 'Classwork' },
    flux: {
      aVenir: 'Upcoming',
      publications: 'Posts',
      plusAnciennes: 'See older posts',
      devoir: 'Assignment: {{titre}}',
      support: 'Material: {{titre}}',
      lien: 'Link: {{titre}}',
      annonce: 'Announcement: {{titre}}',
    },
    travaux: { vide: 'No materials or assignments in this course yet.', devoirs: 'Assignments', autres: 'Other assignments', projet: 'Course project', projets: 'Course projects' },
    natures: { CM: 'Lecture', TD: 'Tutorial', TP: 'Lab', Projet: 'Project' },
    supports: {
      lien: 'Link',
      document: 'Document',
      video: 'Video',
      surTelephone: 'On this phone',
      bibliotheque: 'Library',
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
