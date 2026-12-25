/**
 * App.jsx — Router avec code splitting complet.
 *
 * Chaque import() charge le JS de la page uniquement quand l'utilisateur
 * navigue vers cette route. Le bundle initial passe de 2.1 MB à ~150 kB.
 *
 * Règles :
 *   ✅ Toutes les pages → React.lazy()
 *   ✅ Libs lourdes (jsPDF, XLSX, FullCalendar) → jamais importées ici
 *   ✅ Suspense avec PageSkeleton adapté au contexte
 *   ✅ ErrorBoundary global pour éviter les crashs silencieux
 *   ✅ Préchargement des routes probables au hover
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/common/PrivateRoute';
import { routesEcole } from './routes/RoutesEcole';
import { routesDocuments } from './routes/RoutesDocuments';
import VersTableau from './components/espaces/VersTableau';
import { routesApplications } from './routes/applications';
import { routesProjection } from './routes/projection';
import { routesMotDePasse } from './routes/motDePasse';
import { routesJeux } from './routes/jeux';

// ── Composants de layout critique (jamais lazy — trop fréquents) ──────────
import PageSkeleton from './components/common/PageSkeleton';
import AuthSkeleton from './components/common/AuthSkeleton';
import ErrorBoundary from './components/common/ErrorBoundary';
import { JUSTIFICATIFS_ACTIFS, SURVEILLANCES_ACTIVES } from '../../shared/fonctions.js';

// ─────────────────────────────────────────────────────────────────────────────
// LAZY IMPORTS — 1 chunk par groupe logique
// Vite regroupe automatiquement les pages proches en chunks cohérents.
// ─────────────────────────────────────────────────────────────────────────────

// ── Auth (chunk léger — affiché non authentifié) ──────────────────────────
const Connexion = lazy(() => import('./pages/Connexion'));
// Mot de passe oublié, réinitialisation, changement : routes/motDePasse.jsx
const Accueil = lazy(() => import('./pages/Accueil'));
const Annonces = lazy(() => import('./pages/Annonces'));
const ProjetsFiliere = lazy(() => import('./pages/ProjetsFiliere'));
const EvaluationsMaquette = lazy(() => import('./pages/EvaluationsMaquette'));
const EvaluationsParametres = lazy(() => import('./pages/EvaluationsParametres'));
const EvaluationsGestion = lazy(() => import('./pages/EvaluationsGestion'));
const EvaluationsJury = lazy(() => import('./pages/EvaluationsJury'));
const EvaluationsSaisie = lazy(() => import('./pages/EvaluationsSaisie'));
const MesResultats = lazy(() => import('./pages/MesResultats'));
// Offres de stage (STA-01) : la liste et le formulaire, puis la fiche partagée sans compte
const OffresStage = lazy(() => import('./pages/offres-stage/OffresStage'));
const OffreStagePublique = lazy(() => import('./pages/OffreStagePublique'));
// Espace Carrière (STA-03), écrit après les offres de STA-01 : deux écrans autonomes
const AvisStage = lazy(() => import('./pages/avis-stage/AvisStage'));
const IdeesProjet = lazy(() => import('./pages/avis-stage/IdeesProjet'));
// Annuaire des anciens (STA-04), même espace
const Annuaire = lazy(() => import('./pages/anciens/Annuaire'));
const MaFicheAncien = lazy(() => import('./pages/anciens/MaFiche'));
// Conventions de stage (STA-02, lot 1) : le contrat, son tuteur et sa revue
const Conventions = lazy(() => import('./pages/conventions-stage/Conventions'));
// Documents vérifiables (DOC-01) : l'émission et le registre, puis la vérification par code, sans compte
const DocumentsVerifier = lazy(() => import('./pages/DocumentsVerifier'));
// Suivi du stage (STA-02, lot 2) : page du tuteur, sans compte, par le jeton de la convention
const SuiviStagePublique = lazy(() => import('./pages/SuiviStagePublique'));
const Appel = lazy(() => import('./pages/Appel'));
const Presence = lazy(() => import('./pages/Presence'));

// ── Dashboards (chunk par rôle) ───────────────────────────────────────────

// ── Gestion admin (chunk "admin-gestion") ─────────────────────────────────
// Vite détecte le dossier commun → regroupe automatiquement
const Utilisateurs = lazy(() => import('./pages/gestion/Utilisateurs'));
const Enseignants = lazy(() => import('./pages/gestion/Enseignants'));
const Etudiants = lazy(() => import('./pages/gestion/Etudiants'));
const Filieres = lazy(() => import('./pages/gestion/Filieres'));
const Groupes = lazy(() => import('./pages/gestion/Groupes'));
const Salles = lazy(() => import('./pages/gestion/Salles'));
const Cours = lazy(() => import('./pages/gestion/Cours'));
const Creneaux = lazy(() => import('./pages/gestion/Creneaux'));
const Affectations = lazy(() => import('./pages/gestion/Affectations'));
const Conflits = lazy(() => import('./pages/gestion/Conflits'));
const DemandesReportAdmin = lazy(() => import('./pages/gestion/DemandesReportAdmin'));
const GenerationAuto = lazy(() => import('./pages/gestion/GenerationAutomatique'));
const Campus = lazy(() => import('./pages/gestion/Campus'));
const Calendrier = lazy(() => import('./pages/gestion/Calendrier'));
const ParametresPlanning = lazy(() => import('./pages/gestion/ParametresPlanning'));
const Enseignements = lazy(() => import('./pages/gestion/Enseignements'));

// ── Emplois du temps (chunk "calendar" — FullCalendar isolé) ─────────────
const EmploiDuTempsAdmin = lazy(() => import('./pages/emploi-du-temps/EmploiDuTempsAdmin'));
const StudioPlanification = lazy(() => import('./pages/emploi-du-temps/StudioPlanification'));
const EmploiDuTempsEnseignant = lazy(() => import('./pages/emploi-du-temps/EmploiDuTempsEnseignant'));
const EmploiDuTempsEtudiant = lazy(() => import('./pages/emploi-du-temps/EmploiDuTempsEtudiant'));

// ── Pages partagées ───────────────────────────────────────────────────────
const Notifications = lazy(() => import('./pages/Notifications'));
const Parametres = lazy(() => import('./pages/Parametres'));
const Securite = lazy(() => import('./pages/Securite'));
const Statistiques = lazy(() => import('./pages/Statistiques'));
const MesAffectations = lazy(() => import('./pages/MesAffectations'));
const DemandesReport = lazy(() => import('./pages/DemandesReport'));
const Disponibilites = lazy(() => import('./pages/Disponibilites'));
const MesServices = lazy(() => import('./pages/MesServices'));
const MesClasses = lazy(() => import('./pages/MesClasses'));
const EspaceClasse = lazy(() => import('./pages/EspaceClasse'));
const MesCours = lazy(() => import('./pages/MesCours'));
// Phases P4 à P7 : préparation, réservations, examens, imprévus, suivi, EDT mensuel
const Reservations = lazy(() => import('./pages/Reservations'));
const MesExamens = lazy(() => import('./pages/MesExamens'));
const EdtMensuel = lazy(() => import('./pages/EdtMensuel'));
const Examens = lazy(() => import('./pages/gestion/Examens'));
const Imprevus = lazy(() => import('./pages/gestion/Imprevus'));
const Suivi = lazy(() => import('./pages/gestion/Suivi'));
const Preparation = lazy(() => import('./pages/gestion/Preparation'));
const SignalementsPresence = lazy(() => import('./pages/gestion/SignalementsPresence'));
const JournalSecurite = lazy(() => import('./pages/gestion/JournalSecurite'));
// Justificatifs d'absence (VSC-03a) : la scolarité traite, l'étudiant dépose ; routes absentes tant que la fonction est éteinte
const Justificatifs = lazy(() => import('./pages/gestion/Justificatifs'));
const JustificatifsGuichet = lazy(() => import('./pages/gestion/JustificatifsGuichet'));
const MesAbsences = lazy(() => import('./pages/MesAbsences'));
// Studio quiz : banque, éditeur et résultats (enseignant) ; rejoindre et passer un quiz (étudiant)
const MesQuiz = lazy(() => import('./pages/studio/MesQuiz'));
const EditeurQuiz = lazy(() => import('./pages/studio/EditeurQuiz'));
const ResultatsQuiz = lazy(() => import('./pages/studio/Resultats'));
const QuizEtudiant = lazy(() => import('./pages/studio/Quiz'));
const Epreuve = lazy(() => import('./pages/studio/Epreuve'));
const DirectProjection = lazy(() => import('./pages/studio/DirectProjection'));
const DirectJoueur = lazy(() => import('./pages/studio/DirectJoueur'));
const NotFound = lazy(() => import('./pages/NotFound'));

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS — Suspense boundaries avec fallback adapté
// ─────────────────────────────────────────────────────────────────────────────

/** Pages publiques (connexion, forgot...) — skeleton léger centré */
function PublicPage({ children }) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      {children}
    </Suspense>
  );
}

/** Pages de l'application — skeleton DashboardLayout complet */
function AppPage({ children }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {children}
    </Suspense>
  );
}

/** Pages emploi du temps — skeleton avec indicateur "Chargement du calendrier..." */
function CalendarPage({ children }) {
  return (
    <Suspense fallback={<PageSkeleton hint="Chargement du calendrier..." />}>
      {children}
    </Suspense>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>

          {/* ── Routes publiques ──────────────────────────────────────── */}
          <Route path="/" element={
            <PublicPage><Accueil /></PublicPage>
          } />
          <Route path="/connexion" element={
            <PublicPage><Connexion /></PublicPage>
          } />
          {routesMotDePasse()}

          {/* Fiche partagée d'une offre de stage : sans compte, par son jeton (STA-01) */}
          <Route path="/offres-stage/p/:jeton" element={
            <PublicPage><OffreStagePublique /></PublicPage>
          } />

          {/* Vérification d'un document délivré, par le code imprimé : sans compte (DOC-01) */}
          <Route path="/verifier-document" element={
            <PublicPage><DocumentsVerifier /></PublicPage>
          } />

          {/* Suivi d'un stage : le tuteur saisit la semaine en cours, sans compte (STA-02, lot 2) */}
          <Route path="/suivi-stage/p/:jeton" element={
            <PublicPage><SuiviStagePublique /></PublicPage>
          } />

          {routesApplications()}

          {/* ── Gestion (admin) ───────────────────────────────────────── */}
          <Route path="/gestion/utilisateurs" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Utilisateurs /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/enseignants" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Enseignants /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/etudiants" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Etudiants /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/filieres" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Filieres /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/groupes" element={
            <PrivateRoute requiredRole="admin" allowResponsable>
              <AppPage><Groupes /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/salles" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Salles /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/cours" element={
            <PrivateRoute requiredRole="admin" allowResponsable>
              <AppPage><Cours /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/creneaux" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Creneaux /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/affectations" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Affectations /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/conflits" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Conflits /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/demandes-report" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><DemandesReportAdmin /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/generation-automatique" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><GenerationAuto /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/campus" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Campus /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/calendrier" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Calendrier /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/enseignements" element={
            <PrivateRoute requiredRole="admin" allowResponsable>
              <AppPage><Enseignements /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/configuration" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><ParametresPlanning /></AppPage>
            </PrivateRoute>
          } />
          {/* Ancienne adresse de la page « Configuration » (ADM-02b) */}
          <Route path="/gestion/parametres-planning" element={<Navigate to="/gestion/configuration" replace />} />
          {routesEcole(AppPage)}

          {/* ── Emplois du temps (FullCalendar lazy) ──────────────────── */}
          <Route path="/gestion/emplois-du-temps" element={
            <PrivateRoute requiredRole="admin">
              <CalendarPage><EmploiDuTempsAdmin /></CalendarPage>
            </PrivateRoute>
          } />
          <Route path="/emploi-du-temps/enseignant" element={
            <PrivateRoute requiredRole="enseignant">
              <CalendarPage><EmploiDuTempsEnseignant /></CalendarPage>
            </PrivateRoute>
          } />
          <Route path="/emploi-du-temps/etudiant" element={
            <PrivateRoute requiredRole="etudiant">
              <CalendarPage><EmploiDuTempsEtudiant /></CalendarPage>
            </PrivateRoute>
          } />

          {/* Studio de planification, en lecture (EDT-09 E2) : tout compte qui a planning.lire ; le serveur tranche la portée */}
          <Route path="/planification/studio" element={
            <PrivateRoute requiredDroit="planning.lire">
              <AppPage><StudioPlanification /></AppPage>
            </PrivateRoute>
          } />

          {/* ── Pages partagées ───────────────────────────────────────── */}
          <Route path="/notifications" element={
            <PrivateRoute>
              <AppPage><Notifications /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/appel/:id" element={
            <PrivateRoute requiredRole={['enseignant', 'admin']}>
              <AppPage><Appel /></AppPage>
            </PrivateRoute>
          } />
          {/* Écrans à projeter en classe (appel, quiz en direct), sans le menu de Planner */}
          {routesProjection()}
          <Route path="/presence" element={
            <PrivateRoute requiredRole="etudiant">
              <AppPage><Presence /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/annonces" element={
            <PrivateRoute>
              <AppPage><Annonces /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/annonces/:id" element={
            <PrivateRoute>
              <AppPage><Annonces /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/projets-filiere/:id?" element={
            <PrivateRoute>
              <AppPage><ProjetsFiliere /></AppPage>
            </PrivateRoute>
          } />
          {[
            ['/evaluations/maquette/:id?', 'notes.maquette.ecrire', EvaluationsMaquette],
            ['/evaluations/parametres', 'parametres.modifier', EvaluationsParametres],
            ['/evaluations/gestion/:id?', 'notes.lire.gestion', EvaluationsGestion],
            ['/evaluations/jury/:id?', 'notes.lire.gestion', EvaluationsJury],
            ['/evaluations/saisie/:contexte?/:id?', 'notes.saisir', EvaluationsSaisie],
            ['/mes-resultats/:id?', 'notes.lire.siennes', MesResultats],
          ].map(([path, droit, Page]) => (
            <Route key={path} path={path} element={<PrivateRoute requiredDroit={droit}><AppPage><Page /></AppPage></PrivateRoute>} />
          ))}
          <Route path="/offres-stage" element={
            <PrivateRoute>
              <AppPage><OffresStage /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/avis-stage" element={
            <PrivateRoute>
              <AppPage><AvisStage /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/idees-projet" element={
            <PrivateRoute>
              <AppPage><IdeesProjet /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/anciens" element={
            <PrivateRoute>
              <AppPage><Annuaire /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/anciens/ma-fiche" element={
            <PrivateRoute>
              <AppPage><MaFicheAncien /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/conventions-stage" element={
            <PrivateRoute>
              <AppPage><Conventions /></AppPage>
            </PrivateRoute>
          } />
          {routesDocuments(AppPage)}
          <Route path="/parametres" element={
            <PrivateRoute>
              <AppPage><Parametres /></AppPage>
            </PrivateRoute>
          } />
          {/* Double authentification : page autonome (obligatoire pour l'administration) */}
          <Route path="/securite" element={
            <PrivateRoute requiredRole={['admin', 'enseignant']}>
              <Securite />
            </PrivateRoute>
          } />
          <Route path="/statistiques" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Statistiques /></AppPage>
            </PrivateRoute>
          } />

          {/* ── Pages enseignant ──────────────────────────────────────── */}
          <Route path="/mes-affectations" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><MesAffectations /></AppPage>
            </PrivateRoute>
          } />
          {/* Espace de cours d'une classe : supports en sections (docs/archives/plans/espace-de-cours.md) */}
          <Route path="/mes-classes/:idCours/:idGroupe" element={
            <PrivateRoute requiredRole={['enseignant', 'admin']}>
              <AppPage><EspaceClasse /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/mes-cours" element={
            <PrivateRoute requiredRole="etudiant">
              <AppPage><MesCours /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/mes-cours/:idCours/:idGroupe" element={
            <PrivateRoute requiredRole="etudiant">
              <AppPage><EspaceClasse /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/mes-classes" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><MesClasses /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/demandes-report" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><DemandesReport /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/mes-services" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><MesServices /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/disponibilites" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><Disponibilites /></AppPage>
            </PrivateRoute>
          } />

          {/* ── Entrée depuis les autres espaces (StudyLib, ClassQuiz) ──── */}
          <Route path="/tableau" element={
            <PrivateRoute>
              <VersTableau />
            </PrivateRoute>
          } />

          {/* ── Jeux (étudiants et enseignants : l'administration ne gère pas les jeux) ── */}
          {/* ── Studio quiz ───────────────────────────────────────────── */}
          <Route path="/studio-quiz" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><MesQuiz /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/studio-quiz/passations/:id" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><ResultatsQuiz /></AppPage>
            </PrivateRoute>
          } />
          {/* Quiz en direct : l'enseignant projette, l'étudiant joue (lot SC-1b) */}
          <Route path="/studio-quiz/direct/:id" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><DirectProjection /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/quiz/direct/:id" element={
            <PrivateRoute requiredRole="etudiant">
              <AppPage><DirectJoueur /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/studio-quiz/:id" element={
            <PrivateRoute requiredRole="enseignant">
              <AppPage><EditeurQuiz /></AppPage>
            </PrivateRoute>
          } />
          {/* Deux accès pour l'étudiant, sur téléphone comme sur ordinateur : le code, ou le QR (/quiz/code/…) */}
          <Route path="/quiz" element={
            <PrivateRoute requiredRole="etudiant">
              <AppPage><QuizEtudiant /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/quiz/code/:code" element={
            <PrivateRoute requiredRole="etudiant">
              <AppPage><QuizEtudiant /></AppPage>
            </PrivateRoute>
          } />
          {/* L'enseignant y passe l'aperçu de ses propres quiz */}
          <Route path="/quiz/tentative/:id" element={
            <PrivateRoute requiredRole={['etudiant', 'enseignant']}>
              <AppPage><Epreuve /></AppPage>
            </PrivateRoute>
          } />
          {routesJeux()}

          {/* Ancienne page « Salles disponibles » : la recherche de salle libre se fait dans Réservations */}
          <Route path="/salles-disponibles" element={<Navigate to="/reservations" replace />} />

          {/* ── Phases P4 à P7 ────────────────────────────────────────── */}
          {/* Les réservations de salles sont l'affaire de l'administration : les enseignants n'en font pas */}
          <Route path="/reservations" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Reservations /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/examens" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Examens /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/mes-examens" element={
            <PrivateRoute requiredRole={SURVEILLANCES_ACTIVES ? ['etudiant', 'admin'] : 'etudiant'}>
              <AppPage><MesExamens /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/imprevus" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><Imprevus /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/suivi" element={
            <PrivateRoute requiredRole="admin" allowResponsable>
              <AppPage><Suivi /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/preparation" element={
            <PrivateRoute requiredRole="admin" allowResponsable>
              <AppPage><Preparation /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/gestion/signalements-presence" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><SignalementsPresence /></AppPage>
            </PrivateRoute>
          } />
          {JUSTIFICATIFS_ACTIFS && (
            <>
              <Route path="/gestion/justificatifs" element={
                <PrivateRoute requiredDroit="justificatifs.traiter">
                  <AppPage><Justificatifs /></AppPage>
                </PrivateRoute>
              } />
              <Route path="/gestion/justificatifs/guichet" element={
                <PrivateRoute requiredDroit="justificatifs.traiter">
                  <AppPage><JustificatifsGuichet /></AppPage>
                </PrivateRoute>
              } />
              {/* La notification d'une décision pointe vers « /absences » (serveur, téléphone) : le site l'envoie sur sa page */}
              <Route path="/absences" element={<Navigate to="/mes-absences" replace />} />
              <Route path="/mes-absences" element={
                <PrivateRoute requiredDroit="justificatifs.deposer">
                  <AppPage><MesAbsences /></AppPage>
                </PrivateRoute>
              } />
            </>
          )}
          <Route path="/gestion/journal-securite" element={
            <PrivateRoute requiredRole="admin">
              <AppPage><JournalSecurite /></AppPage>
            </PrivateRoute>
          } />
          <Route path="/emploi-du-temps/mensuel" element={
            <PrivateRoute>
              <AppPage><EdtMensuel /></AppPage>
            </PrivateRoute>
          } />

          {/* ── 404 ───────────────────────────────────────────────────── */}
          <Route path="*" element={
            <Suspense fallback={null}>
              <NotFound />
            </Suspense>
          } />

        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
