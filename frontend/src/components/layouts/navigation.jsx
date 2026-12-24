import {
  LocalLibrary,
  MenuBook,
  Campaign,
  Apartment,
  AssignmentInd,
  BookOnline,
  BusinessCenter,
  Description,
  FactCheck,
  Healing,
  Print,
  Timeline,
  Checklist,
  AutoAwesome,
  Event,
  EventBusy,
  Hub,
  Tune,
  Palette,
  Book,
  CalendarMonth,
  Category,
  EventRepeat,
  Groups,
  Insights,
  PhonelinkLock,
  Policy,
  ManageAccounts,
  MeetingRoom,
  Notifications,
  People,
  PersonOutline,
  Lightbulb,
  RateReview,
  School,
  SportsEsports,
  ViewWeek,
  WarningAmber,
  DepartureBoard as BoardIcon,
  Diversity3,
  Quiz as QuizIcon,
} from '@mui/icons-material';
import { aDroit, entreesJustificatifsPour, estResponsable } from '../../utils/droits';
import { entreesEvaluations, titresEvaluations } from '../evaluations/navigation';
import { CHEMIN_STUDIO, voitLEntreeStudio } from '../studio-planification/entreeStudio.js';
import { ANNONCES_ENSEIGNANTS_ACTIVES, JUSTIFICATIFS_ACTIFS, SURVEILLANCES_ACTIVES } from '../../../../shared/fonctions.js';

/*
 * Navigation de Planner, par rôle : le menu latéral, les onglets du bas sur téléphone, et le titre
 * de chaque page (en-tête et onglet du navigateur). Sorti de DashboardLayout, qui l'affiche.
 */

/** Navigation par rôle : sections (libellé) et entrées (icône, chemin, clé de traduction) */
const navigationParRole = (user) => {
  const role = user?.role;
  if (role === 'admin') {
    return [
      {
        items: [
          { key: 'nav.dashboard', icon: <BoardIcon />, path: '/dashboard/admin' },
          { key: 'nav.announcements', icon: <Campaign />, path: '/annonces' },
          { key: 'nav.offerStages', icon: <BusinessCenter />, path: '/offres-stage' },
          // Conventions de stage : l'administration les reçoit toutes et les signe (STA-02)
          { key: 'nav.conventions', icon: <Description />, path: '/conventions-stage' },
        ],
      },
      {
        section: 'nav.planning',
        items: [
          { key: 'nav.preparation', icon: <Checklist />, path: '/gestion/preparation' },
          // Une entrée pour les trois vues des séances : grille, liste, mois (onglets dans la page)
          { key: 'nav.timetables', icon: <ViewWeek />, path: '/gestion/emplois-du-temps', aussi: ['/gestion/affectations', '/emploi-du-temps/mensuel'] },
          { key: 'nav.reports', icon: <EventRepeat />, path: '/gestion/demandes-report' },
          { key: 'nav.conflicts', icon: <WarningAmber />, path: '/gestion/conflits' },
          { key: 'nav.generation', icon: <AutoAwesome />, path: '/gestion/generation-automatique' },
          { key: 'nav.incidents', icon: <Healing />, path: '/gestion/imprevus' },
          { key: 'nav.bookings', icon: <BookOnline />, path: '/reservations' },
          { key: 'nav.exams', icon: <FactCheck />, path: '/gestion/examens' },
          ...(SURVEILLANCES_ACTIVES ? [{ key: 'nav.myInvigilations', icon: <FactCheck />, path: '/mes-examens' }] : []),
          { key: 'nav.tracking', icon: <Timeline />, path: '/gestion/suivi' },
          { key: 'nav.attendanceReports', icon: <PhonelinkLock />, path: '/gestion/signalements-presence' },
          { key: 'nav.statistics', icon: <Insights />, path: '/statistiques' },
        ],
      },
      {
        section: 'nav.academic',
        items: [
          { key: 'nav.programs', icon: <Category />, path: '/gestion/filieres' },
          { key: 'nav.groups', icon: <Groups />, path: '/gestion/groupes' },
          { key: 'nav.courses', icon: <Book />, path: '/gestion/cours' },
          { key: 'nav.teaching', icon: <Hub />, path: '/gestion/enseignements' },
        ],
      },
      {
        section: 'nav.people',
        items: [
          { key: 'nav.users', icon: <ManageAccounts />, path: '/gestion/utilisateurs' },
          { key: 'nav.securityLog', icon: <Policy />, path: '/gestion/journal-securite' },
          { key: 'nav.teachers', icon: <School />, path: '/gestion/enseignants' },
          { key: 'nav.students', icon: <People />, path: '/gestion/etudiants' },
        ],
      },
      {
        section: 'nav.establishment',
        items: [
          { key: 'nav.calendar', icon: <Event />, path: '/gestion/calendrier' },
          { key: 'nav.campus', icon: <Apartment />, path: '/gestion/campus' },
          { key: 'nav.rooms', icon: <MeetingRoom />, path: '/gestion/salles' },
          { key: 'nav.slots', icon: <CalendarMonth />, path: '/gestion/creneaux' },
          { key: 'nav.planningSettings', icon: <Tune />, path: '/gestion/configuration' },
          { key: 'nav.identity', icon: <Palette />, path: '/gestion/identite' },
        ],
      },
    ];
  }
  if (role === 'enseignant') {
    const sections = [
      {
        items: [
          { key: 'nav.board', icon: <BoardIcon />, path: '/dashboard/enseignant' },
          // Annonces aux classes : pas d'entrée tant que l'envoi est fermé (lot EC-5), sauf pour le
          // responsable de filière, qui écrit à sa filière même envoi fermé (relecture de A)
          ...(ANNONCES_ENSEIGNANTS_ACTIVES || estResponsable(user) ? [{ key: 'nav.announcements', icon: <Campaign />, path: '/annonces' }] : []),
          // Offres de stage : les responsables de filière publient (STA-01)
          ...(estResponsable(user) ? [{ key: 'nav.offerStages', icon: <BusinessCenter />, path: '/offres-stage' }] : []),
          // Conventions et Mon stage : le responsable signe ; le référent suit les stages qui lui sont assignés (STA-05)
          { key: 'nav.conventions', icon: <Description />, path: '/conventions-stage' },
          { key: 'nav.timetable', icon: <ViewWeek />, path: '/emploi-du-temps/enseignant' },
          { key: 'nav.myClasses', icon: <Groups />, path: '/mes-classes' },
          { key: 'nav.myQuizzes', icon: <QuizIcon />, path: '/studio-quiz' },
          // Services, disponibilités et demandes de report : une rubrique à trois onglets (lot E-8)
          { key: 'nav.myService', icon: <AssignmentInd />, path: '/mes-services', aussi: ['/disponibilites', '/demandes-report'] },
          // La Bibliothèque s'ouvre sur ses documents : Planner est déjà le tableau de bord
          { key: 'nav.library', icon: <LocalLibrary />, path: '/biblio/documents' },
          { key: 'nav.games', icon: <SportsEsports />, path: '/jeux' },
        ],
      },
    ];
    // Responsable de filière : préparation de ses filières
    if (estResponsable(user)) {
      sections.push({
        section: 'nav.preparation',
        items: [
          { key: 'nav.preparation', icon: <Checklist />, path: '/gestion/preparation' },
          { key: 'nav.courses', icon: <Book />, path: '/gestion/cours' },
          { key: 'nav.groups', icon: <Groups />, path: '/gestion/groupes' },
          { key: 'nav.teaching', icon: <Hub />, path: '/gestion/enseignements' },
          { key: 'nav.tracking', icon: <Timeline />, path: '/gestion/suivi' },
          { key: 'nav.monthly', icon: <Print />, path: '/emploi-du-temps/mensuel' },
        ],
      });
    }
    return sections;
  }
  return [
    {
      items: [
        { key: 'nav.board', icon: <BoardIcon />, path: '/dashboard/etudiant' },
        { key: 'nav.announcements', icon: <Campaign />, path: '/annonces' },
        { key: 'nav.timetable', icon: <ViewWeek />, path: '/emploi-du-temps/etudiant' },
        { key: 'nav.myExams', icon: <FactCheck />, path: '/mes-examens' },
        { key: 'nav.offerStages', icon: <BusinessCenter />, path: '/offres-stage' },
        // Supports de ses classes (Planner), puis documents de toute l'école (Bibliothèque)
        { key: 'nav.myCourses', icon: <MenuBook />, path: '/mes-cours' },
        { key: 'nav.takeQuiz', icon: <QuizIcon />, path: '/quiz' },
        { key: 'nav.library', icon: <LocalLibrary />, path: '/biblio/documents' },
        // Pas d'« Activités » pour l'étudiant : quiz et jeux se rejoignent par leur code, dans « Quiz »
      ],
    },
    {
      // Espace Carrière : ses conventions (STA-02), les avis de stage, les idées de projet (STA-03)
      // et l'annuaire des anciens (STA-04)
      section: 'nav.career',
      items: [
        { key: 'nav.conventions', icon: <Description />, path: '/conventions-stage' },
        { key: 'nav.reviews', icon: <RateReview />, path: '/avis-stage' },
        { key: 'nav.projectIdeas', icon: <Lightbulb />, path: '/idees-projet' },
        { key: 'nav.alumni', icon: <Diversity3 />, path: '/anciens', aussi: ['/anciens/ma-fiche'] },
      ],
    },
  ];
};

/**
 * Justificatifs d'absence (VSC-03a) : l'entrée de la scolarité et celle de l'étudiant se lisent dans les droits
 * nommés du compte (ADM-01), pas dans son rôle d'ancien modèle. Absentes tant que la fonction est éteinte.
 * Le serveur applique les mêmes droits : masquer une entrée n'est pas une protection.
 */
const ICONES_JUSTIFICATIFS = { scolarite: <FactCheck />, absences: <EventBusy /> };
const entreesJustificatifs = (user) =>
  entreesJustificatifsPour(user, JUSTIFICATIFS_ACTIFS).map((e) => ({ key: e.cle, icon: ICONES_JUSTIFICATIFS[e.icone], path: e.chemin, ...(e.aussi.length ? { aussi: e.aussi } : {}) }));

/**
 * Navigation du compte : celle de son rôle, puis les entrées que ses droits ouvrent (justificatifs), puis les liens
 * de l'école quand l'école a ouvert sa Bibliothèque (S3).
 */
export const navigationFor = (user) => {
  let sections = navigationParRole(user);
  const entrees = [...entreesJustificatifs(user), ...entreesEvaluations(user).map((item) => ({ ...item, icon: <FactCheck /> }))];
  if (voitLEntreeStudio(user)) entrees.push({ key: 'studioPlanification.menu', icon: <ViewWeek />, path: CHEMIN_STUDIO });
  if (['admin', 'etudiant', 'enseignant'].includes(user?.role) || aDroit(user, 'documents.demandes.delivrer')
    || aDroit(user, 'documents.enseignants.demandes.lire') || aDroit(user, 'documents.enseignants.demandes.traiter')) {
    entrees.push({ key: 'documents.titre', icon: <Description />, path: '/documents', aussi: ['/demandes'] });
  }
  if (entrees.length) {
    const [premiere, ...reste] = sections;
    sections = [{ ...premiere, items: [...premiere.items, ...entrees] }, ...reste];
  }
  if (!user?.bibliotheque_active) return sections;
  const items = [{ key: 'liensEcole.titre', icon: <LocalLibrary />, path: '/bibliotheque/liens' }];
  if (user.droits?.includes('bibliotheque.liens.ecrire')) {
    items.push({ key: 'liensEcole.gestion', icon: <Book />, path: '/gestion/liens-ecole' });
  }
  return [...sections, { items }];
};
/** Onglets du bas sur téléphone (étudiant et enseignant) */
export const bottomTabsFor = (role) => {
  const base = role === 'enseignant' ? 'enseignant' : 'etudiant';
  const tabs = [
    { key: 'nav.board', icon: <BoardIcon />, path: `/dashboard/${base}` },
    { key: 'nav.week', icon: <ViewWeek />, path: `/emploi-du-temps/${base}` },
  ];
  // Enseignant : ses classes (appel, devoirs, messages) ; « Mes séances » reste dans le menu
  if (role === 'enseignant') tabs.push({ key: 'nav.myClasses', icon: <Groups />, path: '/mes-classes' });
  tabs.push(
    { key: 'nav.alerts', icon: <Notifications />, path: '/notifications', badge: true },
    { key: 'nav.account', icon: <PersonOutline />, path: '/parametres' }
  );
  return tabs;
};
// Rubriques dont les sous-pages gardent le titre et l'entrée de menu active
export const RUBRIQUES_PARENTES = ['/demandes', '/jeux', '/annonces', '/mes-classes', '/mes-cours', '/gestion/justificatifs', '/projets-filiere', ...Object.keys(titresEvaluations)];

const TITLE_KEYS = {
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
