// Entrées web des documents, des alertes de suivi et de l’impression d’une attestation.
import { lazy } from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';

const Documents = lazy(() => import('../pages/Documents'));
const AlerteDemande = lazy(() => import('../pages/documents/AlerteDemande'));
const ImprimerDocument = lazy(() => import('../pages/ImprimerDocument'));

export const routesDocuments = (Page) => (
  <>
    <Route path="/documents" element={<Page><Documents /></Page>} />
    <Route path="/documents/:id/imprimer" element={<Page><ImprimerDocument /></Page>} />
    <Route path="/demandes/:id" element={<PrivateRoute><Page><AlerteDemande /></Page></PrivateRoute>} />
  </>
);
