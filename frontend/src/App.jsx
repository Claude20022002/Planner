/**
 * App.jsx — routeur du site, avec découpage du code : chaque page se charge à la première visite.
 *
 * Les routes protégées sont rangées par application dans routes/ (ADM-01 lot d) et gardées par les droits
 * de leur page (components/layouts/navigation/droitsPages.js) ; ce fichier garde les pages publiques.
 * Règles : toutes les pages en React.lazy() ; jamais de bibliothèque lourde (jsPDF, XLSX, FullCalendar)
 * importée ici ; un squelette adapté pendant le chargement ; une ErrorBoundary globale.
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import { AppPage, PublicPage } from './routes/enveloppes';
import { routesApplications } from './routes/applications';
import { routesGestion } from './routes/gestion';
import { routesEnseignant } from './routes/enseignant';
import { routesEtudiant } from './routes/etudiant';
import { routesCommunes } from './routes/communes';
import { routesEcole } from './routes/RoutesEcole';
import { routesDocuments } from './routes/RoutesDocuments';
import { routesProjection } from './routes/projection';
import { routesMotDePasse } from './routes/motDePasse';
import { routesJeux } from './routes/jeux';

// Pages publiques, sans compte (mot de passe oublié, réinitialisation, changement : routes/motDePasse.jsx)
const Connexion = lazy(() => import('./pages/Connexion'));
const Accueil = lazy(() => import('./pages/Accueil'));
// Fiche partagée d'une offre de stage, par son jeton (STA-01)
const OffreStagePublique = lazy(() => import('./pages/OffreStagePublique'));
// Vérification d'un document délivré, par le code imprimé (DOC-01)
const DocumentsVerifier = lazy(() => import('./pages/DocumentsVerifier'));
// Suivi d'un stage : le tuteur saisit la semaine en cours, par le jeton de la convention (STA-02, lot 2)
const SuiviStagePublique = lazy(() => import('./pages/SuiviStagePublique'));
const NotFound = lazy(() => import('./pages/NotFound'));

const publiques = [
  ['/', Accueil],
  ['/connexion', Connexion],
  ['/offres-stage/p/:jeton', OffreStagePublique],
  ['/verifier-document', DocumentsVerifier],
  ['/suivi-stage/p/:jeton', SuiviStagePublique],
];

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {publiques.map(([path, Page]) => (
            <Route key={path} path={path} element={<PublicPage><Page /></PublicPage>} />
          ))}
          {routesMotDePasse()}
          {routesApplications()}
          {routesGestion()}
          {routesEcole(AppPage)}
          {routesEnseignant()}
          {/* Écrans à projeter en classe (appel), sans le menu de Planner */}
          {routesProjection()}
          {routesEtudiant()}
          {routesCommunes()}
          {routesDocuments(AppPage)}
          {routesJeux()}
          <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
