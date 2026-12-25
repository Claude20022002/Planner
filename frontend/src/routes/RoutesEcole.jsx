// Entrées web de l'identité et de la Bibliothèque de l'école.
import { lazy } from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';

const IdentiteEcole = lazy(() => import('../pages/gestion/IdentiteEcole'));
const SignaturesAnnonces = lazy(() => import('../pages/gestion/SignaturesAnnonces'));
const LiensEcole = lazy(() => import('../pages/gestion/LiensEcole'));

/** Assemble ces routes dans l'enveloppe de pages de l'application. */
export const routesEcole = (Page) => (
  <>
    <Route path="/gestion/identite" element={<PrivateRoute requiredRole="admin"><Page><IdentiteEcole /></Page></PrivateRoute>} />
    <Route path="/gestion/signatures" element={<PrivateRoute requiredDroit="etablissement.ecrire"><Page><SignaturesAnnonces /></Page></PrivateRoute>} />
    <Route path="/bibliotheque/liens" element={<PrivateRoute><Page><LiensEcole /></Page></PrivateRoute>} />
    <Route path="/gestion/liens-ecole" element={
      <PrivateRoute requiredDroit="bibliotheque.liens.ecrire"><Page><LiensEcole key="gestion" administrer /></Page></PrivateRoute>
    } />
  </>
);
