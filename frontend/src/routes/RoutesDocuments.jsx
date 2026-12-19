// Entrées web des documents et des alertes de suivi DOC-03.
import { lazy } from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';

const Documents = lazy(() => import('../pages/Documents'));
const MesDemandes = lazy(() => import('../pages/documents/MesDemandes'));

export const routesDocuments = (Page) => (
  <>
    <Route path="/documents" element={<Page><Documents /></Page>} />
    <Route path="/demandes/:id" element={<PrivateRoute requiredRole="etudiant"><Page><MesDemandes depuisAlerte /></Page></PrivateRoute>} />
  </>
);
