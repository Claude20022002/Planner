/**
 * Routes gardées (ADM-01 lot d) : chaque route protégée passe par `garde`, qui nomme sa page dans DROITS_PAGES
 * (components/layouts/navigation/droitsPages.js) ; `connecte` ouvre une page à tout compte connecté.
 */
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';
import { AppPage } from './enveloppes';

/** Route ouverte par les droits de sa page (le motif de la route est sa clé dans DROITS_PAGES). */
export const garde = (path, contenu) => (
  <Route key={path} path={path} element={<PrivateRoute page={path}>{contenu}</PrivateRoute>} />
);

/** Route ouverte à tout compte connecté. */
export const connecte = (path, contenu) => (
  <Route key={path} path={path} element={<PrivateRoute>{contenu}</PrivateRoute>} />
);

/** Liste [adresse, Page] → routes gardées dans l'enveloppe des pages. */
export const gardees = (liste, Enveloppe = AppPage) => liste.map(([path, Page]) => garde(path, <Enveloppe><Page /></Enveloppe>));
