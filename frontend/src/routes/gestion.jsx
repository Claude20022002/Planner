/**
 * Routes de gestion de l'école (ADM-01 lot d), rangées par application : administration système, direction,
 * scolarité, pédagogie, planification, salles. Chacune s'ouvre par les droits de sa page (DROITS_PAGES).
 */
import { lazy } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { JUSTIFICATIFS_ACTIFS } from '../../../shared/fonctions.js';
import { CalendarPage } from './enveloppes';
import { gardees } from './gardes';

const Utilisateurs = lazy(() => import('../pages/gestion/Utilisateurs'));
const JournalSecurite = lazy(() => import('../pages/gestion/JournalSecurite'));
const Statistiques = lazy(() => import('../pages/Statistiques'));
const ParametresPlanning = lazy(() => import('../pages/gestion/ParametresPlanning'));
const Etudiants = lazy(() => import('../pages/gestion/Etudiants'));
const SignalementsPresence = lazy(() => import('../pages/gestion/SignalementsPresence'));
const DemandesReportAdmin = lazy(() => import('../pages/gestion/DemandesReportAdmin'));
const Imprevus = lazy(() => import('../pages/gestion/Imprevus'));
const Justificatifs = lazy(() => import('../pages/gestion/Justificatifs'));
const JustificatifsGuichet = lazy(() => import('../pages/gestion/JustificatifsGuichet'));
const Filieres = lazy(() => import('../pages/gestion/Filieres'));
const Enseignants = lazy(() => import('../pages/gestion/Enseignants'));
const Groupes = lazy(() => import('../pages/gestion/Groupes'));
const Cours = lazy(() => import('../pages/gestion/Cours'));
const Enseignements = lazy(() => import('../pages/gestion/Enseignements'));
const Preparation = lazy(() => import('../pages/gestion/Preparation'));
const Suivi = lazy(() => import('../pages/gestion/Suivi'));
const EmploiDuTempsAdmin = lazy(() => import('../pages/emploi-du-temps/EmploiDuTempsAdmin'));
const StudioPlanification = lazy(() => import('../pages/emploi-du-temps/StudioPlanification'));
const Affectations = lazy(() => import('../pages/gestion/Affectations'));
const Conflits = lazy(() => import('../pages/gestion/Conflits'));
const GenerationAuto = lazy(() => import('../pages/gestion/GenerationAutomatique'));
const Examens = lazy(() => import('../pages/gestion/Examens'));
const Calendrier = lazy(() => import('../pages/gestion/Calendrier'));
const Creneaux = lazy(() => import('../pages/gestion/Creneaux'));
const Salles = lazy(() => import('../pages/gestion/Salles'));
const Campus = lazy(() => import('../pages/gestion/Campus'));
const Reservations = lazy(() => import('../pages/Reservations'));

/** Routes de gestion, à placer telles quelles dans <Routes>. */
export const routesGestion = () => [
  // Administration système (l'identité et les signatures : RoutesEcole.jsx)
  ...gardees([
    ['/gestion/utilisateurs', Utilisateurs],
    ['/gestion/journal-securite', JournalSecurite],
  ]),
  // Direction (le tableau d'aujourd'hui : applications.jsx)
  ...gardees([
    ['/statistiques', Statistiques],
    ['/gestion/configuration', ParametresPlanning],
  ]),
  // Ancienne adresse de la page « Configuration » (ADM-02b)
  <Route key="/gestion/parametres-planning" path="/gestion/parametres-planning" element={<Navigate to="/gestion/configuration" replace />} />,
  // Scolarité et vie scolaire
  ...gardees([
    ['/gestion/etudiants', Etudiants],
    ['/gestion/signalements-presence', SignalementsPresence],
    ['/gestion/demandes-report', DemandesReportAdmin],
    ['/gestion/imprevus', Imprevus],
    ...(JUSTIFICATIFS_ACTIFS ? [['/gestion/justificatifs', Justificatifs], ['/gestion/justificatifs/guichet', JustificatifsGuichet]] : []),
  ]),
  // Pédagogie
  ...gardees([
    ['/gestion/filieres', Filieres],
    ['/gestion/enseignants', Enseignants],
    ['/gestion/groupes', Groupes],
    ['/gestion/cours', Cours],
    ['/gestion/enseignements', Enseignements],
    ['/gestion/preparation', Preparation],
    ['/gestion/suivi', Suivi],
  ]),
  // Planification
  ...gardees([['/gestion/emplois-du-temps', EmploiDuTempsAdmin]], CalendarPage),
  ...gardees([
    ['/gestion/affectations', Affectations],
    ['/gestion/conflits', Conflits],
    ['/gestion/generation-automatique', GenerationAuto],
    ['/gestion/examens', Examens],
    ['/gestion/calendrier', Calendrier],
    ['/gestion/creneaux', Creneaux],
    // Studio de planification, en lecture (EDT-09 E2) : planning.lire ; le serveur tranche la portée
    ['/planification/studio', StudioPlanification],
  ]),
  // Salles (les enseignants ne réservent pas : c'est l'affaire des salles et de la direction)
  ...gardees([
    ['/gestion/salles', Salles],
    ['/gestion/campus', Campus],
    ['/reservations', Reservations],
  ]),
  // Ancienne page « Salles disponibles » : la recherche de salle libre se fait dans Réservations
  <Route key="/salles-disponibles" path="/salles-disponibles" element={<Navigate to="/reservations" replace />} />,
];
