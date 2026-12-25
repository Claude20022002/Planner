/**
 * Rubriques du site, chacune dans son application (ADM-01 lot d, § 4.2 du plan ; UIX-14 § 4.6) : clé de
 * traduction, adresse, icône, alias. Une rubrique se voit si les droits du compte ouvrent sa page
 * (DROITS_PAGES), ou par sa `regle` propre quand la page sert plusieurs publics ; `si` ajoute une condition.
 * Une même page peut être dans deux applications : la grille ne la montre que dans la première du compte.
 * Données seules (les icônes sont nommées, dessinées par icones.jsx) : le test du serveur les lit avec la matrice.
 */
import { ANNONCES_ENSEIGNANTS_ACTIVES, JUSTIFICATIFS_ACTIFS, SURVEILLANCES_ACTIVES } from '../../../../../shared/fonctions.js';
import { titresEvaluations } from '../../evaluations/navigation.js';
import { CHEMIN_STUDIO, voitLEntreeStudio } from '../../studio-planification/entreeStudio.js';
import { DROITS_PAGES, ROLES_PERSONNEL } from './droitsPages.js';

const roles = (...liste) => ({ roles: liste });
const droits = (...liste) => ({ droits: liste });
const ETUDIANT = roles('etudiant');
const GESTION_STAGES = roles('scolarite', 'resp_pedagogique');
const justificatifsActifs = () => JUSTIFICATIFS_ACTIFS;
const bibliothequeOuverte = (user) => Boolean(user?.bibliotheque_active);
const note = (app, path, icon = 'FactCheck', regle) => ({ app, key: titresEvaluations[path], path, icon, regle });

export const RUBRIQUES = [
  // Administration système
  { app: 'systeme', key: 'nav.users', path: '/gestion/utilisateurs', icon: 'ManageAccounts' },
  { app: 'systeme', key: 'nav.securityLog', path: '/gestion/journal-securite', icon: 'Policy' },
  { app: 'systeme', key: 'nav.identity', path: '/gestion/identite', icon: 'Palette' },
  { app: 'systeme', key: 'signaturesAnnonce.titre', path: '/gestion/signatures', icon: 'HistoryEdu' },
  // Direction : l'ancien tableau de l'administration en tête (Q2), jusqu'à sa Vue d'ensemble (UIX-14c)
  { app: 'direction', key: 'nav.dashboard', path: '/dashboard/admin', icon: 'BoardIcon' },
  { app: 'direction', key: 'nav.statistics', path: '/statistiques', icon: 'Insights' },
  { app: 'direction', key: 'nav.planningSettings', path: '/gestion/configuration', icon: 'Tune' },
  note('direction', '/evaluations/jury', 'FactCheck', droits('notes.jury.designer', 'notes.jury.deliberer', 'notes.jury.publier')),
  note('direction', '/evaluations/parametres'),
  // Scolarité : les rubriques de gestion communes à plusieurs publics sont ici (Q7)
  { app: 'scolarite', key: 'nav.students', path: '/gestion/etudiants', icon: 'People' },
  { app: 'scolarite', key: 'nav.reports', path: '/gestion/demandes-report', icon: 'EventRepeat' },
  { app: 'scolarite', key: 'nav.incidents', path: '/gestion/imprevus', icon: 'Healing' },
  { app: 'scolarite', key: 'justificatifs.navScolarite', path: '/gestion/justificatifs', aussi: ['/gestion/justificatifs/guichet'], icon: 'FactCheck', si: justificatifsActifs },
  { app: 'scolarite', key: 'documents.titre', path: '/documents', aussi: ['/demandes'], icon: 'Description', regle: droits('documents.demandes.delivrer', 'documents.enseignants.demandes.lire', 'documents.enseignants.demandes.traiter') },
  { app: 'scolarite', key: 'nav.offerStages', path: '/offres-stage', icon: 'BusinessCenter', regle: GESTION_STAGES },
  { app: 'scolarite', key: 'nav.conventions', path: '/conventions-stage', icon: 'Description', regle: GESTION_STAGES },
  { app: 'scolarite', key: 'nav.announcements', path: '/annonces', icon: 'Campaign', regle: droits('annonces.ecole', 'annonces.toutes', 'annonces.portee') },
  // Pédagogie
  { app: 'pedagogie', key: 'nav.programs', path: '/gestion/filieres', icon: 'Category' },
  { app: 'pedagogie', key: 'nav.groups', path: '/gestion/groupes', icon: 'Groups' },
  { app: 'pedagogie', key: 'nav.courses', path: '/gestion/cours', icon: 'Book' },
  { app: 'pedagogie', key: 'nav.teaching', path: '/gestion/enseignements', icon: 'Hub' },
  { app: 'pedagogie', key: 'nav.teachers', path: '/gestion/enseignants', icon: 'School' },
  { app: 'pedagogie', key: 'nav.preparation', path: '/gestion/preparation', icon: 'Checklist' },
  { app: 'pedagogie', key: 'nav.tracking', path: '/gestion/suivi', icon: 'Timeline' },
  // Projets de filière : l'accès se lit dans la liste réelle (useAccesProjets), passé par la grille
  { app: 'pedagogie', key: 'projetsFiliere.titre', path: '/projets-filiere', icon: 'School', si: (_user, contexte) => Boolean(contexte.accesProjets) },
  note('pedagogie', '/evaluations/maquette'),
  note('pedagogie', '/evaluations/gestion'),
  // Planification : une entrée pour les trois vues des séances (grille, liste, mois)
  { app: 'planification', key: 'nav.timetables', path: '/gestion/emplois-du-temps', aussi: ['/gestion/affectations'], icon: 'ViewWeek' },
  { app: 'planification', key: 'nav.generation', path: '/gestion/generation-automatique', icon: 'AutoAwesome' },
  { app: 'planification', key: 'nav.conflicts', path: '/gestion/conflits', icon: 'WarningAmber' },
  { app: 'planification', key: 'nav.exams', path: '/gestion/examens', icon: 'FactCheck' },
  { app: 'planification', key: 'nav.calendar', path: '/gestion/calendrier', icon: 'Event' },
  { app: 'planification', key: 'nav.slots', path: '/gestion/creneaux', icon: 'CalendarMonth' },
  // Studio de planification (EDT-09 E2) : l'entrée n'est montrée qu'au planificateur, à la direction et à l'observateur (chef, 22 déc.)
  { app: 'planification', key: 'studioPlanification.menu', path: CHEMIN_STUDIO, icon: 'ViewWeek', si: voitLEntreeStudio },
  { app: 'planification', key: 'nav.monthly', path: '/emploi-du-temps/mensuel', icon: 'Print', regle: DROITS_PAGES['/gestion/emplois-du-temps'] },
  // Salles
  { app: 'salles', key: 'nav.campus', path: '/gestion/campus', icon: 'Apartment' },
  { app: 'salles', key: 'nav.rooms', path: '/gestion/salles', icon: 'MeetingRoom' },
  { app: 'salles', key: 'nav.bookings', path: '/reservations', icon: 'BookOnline' },
  // Comptabilité : le suivi, pour l'export des heures des vacataires
  { app: 'comptabilite', key: 'nav.tracking', path: '/gestion/suivi', icon: 'Timeline' },
  // Espace enseignant (l'intervenant y entre par ses droits, Q5)
  { app: 'enseignant', key: 'nav.board', path: '/dashboard/enseignant', icon: 'BoardIcon' },
  { app: 'enseignant', key: 'nav.timetable', path: '/emploi-du-temps/enseignant', icon: 'ViewWeek' },
  { app: 'enseignant', key: 'nav.myClasses', path: '/mes-classes', icon: 'Groups' },
  { app: 'enseignant', key: 'nav.myQuizzes', path: '/studio-quiz', icon: 'QuizIcon' },
  { app: 'enseignant', key: 'nav.games', path: '/jeux', icon: 'SportsEsports', regle: roles('enseignant', 'intervenant') },
  // Services, disponibilités et demandes de report : une rubrique à trois onglets (lot E-8)
  { app: 'enseignant', key: 'nav.myService', path: '/mes-services', aussi: ['/disponibilites', '/demandes-report'], icon: 'AssignmentInd' },
  { app: 'enseignant', key: 'nav.myInvigilations', path: '/mes-examens', icon: 'FactCheck', regle: { roles: ROLES_PERSONNEL }, si: () => SURVEILLANCES_ACTIVES },
  // Annonces à ses groupes : pas d'entrée tant que l'envoi est fermé (lot EC-5) ; l'intervenant n'en a pas
  { app: 'enseignant', key: 'nav.announcements', path: '/annonces', icon: 'Campaign', regle: droits('annonces.groupes'), si: () => ANNONCES_ENSEIGNANTS_ACTIVES },
  // Conventions : le référent suit les stages qui lui sont assignés (STA-05)
  { app: 'enseignant', key: 'nav.conventions', path: '/conventions-stage', icon: 'Description', regle: roles('enseignant') },
  note('enseignant', '/evaluations/saisie'),
  // Ses demandes de documents (MOB-23, lot 7a)
  { app: 'enseignant', key: 'documents.titre', path: '/documents', aussi: ['/demandes'], icon: 'Description', regle: roles('enseignant') },
  // Bibliothèque : ses documents (autre application, même origine), puis les liens de l'école (S3)
  { app: 'bibliotheque', key: 'nav.library', path: '/biblio/documents', icon: 'LocalLibrary', regle: roles('enseignant', 'intervenant', 'etudiant', 'resp_pedagogique') },
  { app: 'bibliotheque', key: 'liensEcole.titre', path: '/bibliotheque/liens', icon: 'LocalLibrary', si: bibliothequeOuverte },
  { app: 'bibliotheque', key: 'liensEcole.gestion', path: '/gestion/liens-ecole', icon: 'Book', si: bibliothequeOuverte },
  // Portail étudiant, puis sa Carrière : conventions (STA-02), avis, idées de projet (STA-03), anciens (STA-04)
  { app: 'etudiant', key: 'nav.board', path: '/dashboard/etudiant', icon: 'BoardIcon' },
  { app: 'etudiant', key: 'nav.announcements', path: '/annonces', icon: 'Campaign', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.timetable', path: '/emploi-du-temps/etudiant', icon: 'ViewWeek' },
  { app: 'etudiant', key: 'nav.myExams', path: '/mes-examens', icon: 'FactCheck', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.myCourses', path: '/mes-cours', icon: 'MenuBook' },
  { app: 'etudiant', key: 'nav.takeQuiz', path: '/quiz', icon: 'QuizIcon' },
  { app: 'etudiant', key: 'justificatifs.navMesAbsences', path: '/mes-absences', icon: 'EventBusy', si: justificatifsActifs },
  note('etudiant', '/mes-resultats'),
  { app: 'etudiant', key: 'documents.titre', path: '/documents', aussi: ['/demandes'], icon: 'Description', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.offerStages', path: '/offres-stage', icon: 'BusinessCenter', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.conventions', path: '/conventions-stage', icon: 'Description', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.reviews', path: '/avis-stage', icon: 'RateReview', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.projectIdeas', path: '/idees-projet', icon: 'Lightbulb', regle: ETUDIANT },
  { app: 'etudiant', key: 'nav.alumni', path: '/anciens', aussi: ['/anciens/ma-fiche'], icon: 'Diversity3', regle: ETUDIANT },
  // Vie scolaire (« Corrections d'appel », Q11 : avec sa page, UIX-14b)
  { app: 'vie_scolaire', key: 'nav.attendanceReports', path: '/gestion/signalements-presence', icon: 'PhonelinkLock' },
  // Observation : les mêmes pages, en lecture, par ses droits (planning.lire, enseignements.lire, statistiques.ecole)
  { app: 'observation', key: 'nav.timetables', path: '/gestion/emplois-du-temps', aussi: ['/gestion/affectations'], icon: 'ViewWeek' },
  { app: 'observation', key: 'nav.teaching', path: '/gestion/enseignements', icon: 'Hub' },
  { app: 'observation', key: 'nav.tracking', path: '/gestion/suivi', icon: 'Timeline' },
  { app: 'observation', key: 'nav.statistics', path: '/statistiques', icon: 'Insights' },
  { app: 'observation', key: 'studioPlanification.menu', path: CHEMIN_STUDIO, icon: 'ViewWeek', si: voitLEntreeStudio },
];

/** Entrées communes, montrées sur une page qui n'est dans aucune application du compte (Q6). */
export const COMMUNES = [
  { key: 'nav.announcements', path: '/annonces', icon: 'Campaign' },
  { key: 'nav.notifications', path: '/notifications', icon: 'Notifications' },
];

/** Onglets du bas sur téléphone : ceux de l'Espace enseignant ou du Portail étudiant. */
export const ONGLETS = {
  enseignant: [
    { key: 'nav.board', icon: 'BoardIcon', path: '/dashboard/enseignant' },
    { key: 'nav.week', icon: 'ViewWeek', path: '/emploi-du-temps/enseignant' },
    { key: 'nav.myClasses', icon: 'Groups', path: '/mes-classes' },
  ],
  etudiant: [
    { key: 'nav.board', icon: 'BoardIcon', path: '/dashboard/etudiant' },
    { key: 'nav.week', icon: 'ViewWeek', path: '/emploi-du-temps/etudiant' },
  ],
  communs: [
    { key: 'nav.alerts', icon: 'Notifications', path: '/notifications', badge: true },
    { key: 'nav.account', icon: 'PersonOutline', path: '/parametres' },
  ],
};
