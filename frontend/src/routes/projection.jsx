import { lazy, Suspense } from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';
import PageSkeleton from '../components/common/PageSkeleton';

/**
 * Écrans à projeter en classe, sans le menu de Planner : l'appel par QR et le quiz en
 * direct, lancé depuis « Mes quiz » (QJE-19, lot A).
 * Sortis d'App.jsx (déjà trop long) ; App.jsx les insère dans ses routes par routesProjection().
 */

const AppelProjection = lazy(() => import('../pages/AppelProjection'));
const DirectProjection = lazy(() => import('../pages/studio/DirectProjection'));

const ecran = (page, cle) => (
  <PrivateRoute page={cle}>
    <Suspense fallback={<PageSkeleton />}>{page}</Suspense>
  </PrivateRoute>
);

/** Routes des écrans projetés, à placer telles quelles dans <Routes>. */
export const routesProjection = () => [
  <Route key="appel" path="/appel/:id/projection" element={ecran(<AppelProjection />, '/appel/:id/projection')} />,
  <Route key="quiz-direct" path="/studio-quiz/direct/:id" element={ecran(<DirectProjection />, '/studio-quiz/direct/:id')} />,
];
