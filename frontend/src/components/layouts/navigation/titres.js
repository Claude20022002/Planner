/**
 * Titres des pages (en-tête et onglet du navigateur) : la clé de traduction de chaque adresse, ou celle de
 * sa rubrique parente. Sorti de navigation.jsx (ADM-01 lot d).
 */
import { titresEvaluations } from '../../evaluations/navigation';
import { CHEMIN_STUDIO } from '../../studio-planification/entreeStudio.js';

// Rubriques dont les sous-pages gardent le titre et l'entrée de menu active
export const RUBRIQUES_PARENTES = ['/demandes', '/jeux', '/annonces', '/mes-classes', '/mes-cours', '/gestion/justificatifs', '/projets-filiere', ...Object.keys(titresEvaluations)];

export const TITLE_KEYS = {
  '/applications': 'applications.titre',
  '/dashboard/admin': 'nav.dashboard',
  '/dashboard/enseignant': 'nav.board',
  '/dashboard/etudiant': 'nav.board',
  '/gestion/utilisateurs': 'nav.users',
  '/gestion/enseignants': 'nav.teachers',
  '/gestion/etudiants': 'nav.students',
  '/gestion/filieres': 'nav.programs',
  '/gestion/groupes': 'nav.groups',
  '/gestion/salles': 'nav.rooms',
  '/gestion/cours': 'nav.courses',
  '/gestion/creneaux': 'nav.slots',
  '/gestion/affectations': 'nav.sessions',
  '/gestion/conflits': 'nav.conflicts',
  '/gestion/demandes-report': 'nav.reports',
  '/gestion/generation-automatique': 'nav.generation',
  [CHEMIN_STUDIO]: 'studioPlanification.titre',
  '/gestion/emplois-du-temps': 'nav.timetables',
  '/gestion/campus': 'nav.campus',
  '/gestion/calendrier': 'nav.calendar',
  '/gestion/parametres-planning': 'nav.planningSettings',
  '/gestion/configuration': 'nav.planningSettings',
  '/gestion/identite': 'nav.identity',
  '/gestion/signatures': 'signaturesAnnonce.titre',
  '/bibliotheque/liens': 'liensEcole.titre',
  '/gestion/liens-ecole': 'liensEcole.gestion',
  '/gestion/enseignements': 'nav.teaching',
  '/statistiques': 'nav.statistics',
  '/notifications': 'nav.notifications',
  '/presence': 'nav.presence',
  '/annonces': 'nav.announcements',
  '/projets-filiere': 'projetsFiliere.titre',
  ...titresEvaluations,
  '/offres-stage': 'nav.offerStages',
  '/conventions-stage': 'nav.conventions',
  '/avis-stage': 'nav.reviews',
  '/idees-projet': 'nav.projectIdeas',
  '/anciens': 'nav.alumni',
  '/anciens/ma-fiche': 'nav.alumni',
  '/parametres': 'nav.settings',
  '/mes-affectations': 'nav.mySessions',
  '/mes-classes': 'nav.myClasses',
  '/studio-quiz': 'nav.myQuizzes',
  '/quiz': 'nav.takeQuiz',
  '/mes-cours': 'nav.myCourses',
  '/mes-services': 'nav.myService',
  '/reservations': 'nav.bookings',
  '/mes-examens': 'nav.myExams',
  '/gestion/examens': 'nav.exams',
  '/gestion/imprevus': 'nav.incidents',
  '/gestion/suivi': 'nav.tracking',
  '/gestion/signalements-presence': 'nav.attendanceReports',
  '/gestion/journal-securite': 'nav.securityLog',
  '/gestion/justificatifs': 'justificatifs.navScolarite',
  '/mes-absences': 'justificatifs.navMesAbsences',
  '/documents': 'documents.titre',
  '/demandes': 'documents.onglets.mesDemandes',
  '/gestion/preparation': 'nav.preparation',
  '/emploi-du-temps/mensuel': 'nav.monthly',
  '/disponibilites': 'nav.myService',
  '/demandes-report': 'nav.myService',
  '/emploi-du-temps/enseignant': 'nav.timetable',
  '/emploi-du-temps/etudiant': 'nav.timetable',
  '/jeux': 'nav.games',
  '/jeux/terminal-linux': 'nav.games',
};

/** Rend la clé de traduction du titre d'une adresse : la sienne, celle de sa rubrique parente, ou le nom de l'application. */
export const cleDuTitre = (chemin) => {
  const parente = RUBRIQUES_PARENTES.find((p) => chemin.startsWith(`${p}/`));
  return TITLE_KEYS[chemin] || TITLE_KEYS[parente] || 'app.name';
};
