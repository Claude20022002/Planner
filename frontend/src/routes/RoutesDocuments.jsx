// Entrées web des documents, des alertes de suivi et de l’impression d’une attestation.
import { lazy } from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';
import { useAuth } from '../contexts/AuthContext';

const Documents = lazy(() => import('../pages/Documents'));
const MesDemandes = lazy(() => import('../pages/documents/MesDemandes'));
const MesDemandesEnseignant = lazy(() => import('../pages/documents/MesDemandesEnseignant'));
const ImprimerDocument = lazy(() => import('../pages/ImprimerDocument'));

function AlerteDemande() {
  const { user } = useAuth();
  if (user?.role === 'enseignant') return <MesDemandesEnseignant depuisAlerte />;
  return <MesDemandes depuisAlerte />;
}

export const routesDocuments = (Page) => (
  <>
    <Route path="/documents" element={<Page><Documents /></Page>} />
    <Route path="/documents/:id/imprimer" element={<Page><ImprimerDocument /></Page>} />
    <Route path="/demandes/:id" element={<PrivateRoute><Page><AlerteDemande /></Page></PrivateRoute>} />
  </>
);
