/** Routes des jeux extraites de App pour que l'ajout de simulations n'alourdisse pas la coque de l'application. */
import { lazy, Suspense } from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';
import PageSkeleton from '../components/common/PageSkeleton';
const Jeux = lazy(() => import('../pages/jeux/AccueilJeux'));
const JeuTerminal = lazy(() => import('../pages/jeux/JeuTerminal'));
const JeuSimulation = lazy(() => import('../pages/jeux/JeuSimulation'));
const DevoirJouer = lazy(() => import('../pages/jeux/DevoirJouer'));
const DevoirsFichier = lazy(() => import('../pages/jeux/DevoirsFichier'));
const DevoirFichier = lazy(() => import('../pages/jeux/DevoirFichier'));
const SessionJeu = lazy(() => import('../pages/jeux/SessionJeu'));
const RejoindreJeu = lazy(() => import('../pages/jeux/RejoindreJeu'));
const JeuEnDirect = lazy(() => import('../pages/jeux/JeuEnDirect'));
const ecran = (path, page) => (
    <Route key={path} path={path} element={<PrivateRoute page={path}><Suspense fallback={<PageSkeleton />}>{page}</Suspense></PrivateRoute>} />
);

/**
 * Routes des jeux, chacune ouverte par les droits de sa page (ADM-01 lot d, DROITS_PAGES) : les pages communes
 * par `jeux.jouer`, celles d'un seul côté par le rôle. /jeux/:code reste après les routes fixes (sessions,
 * direct, devoirs) pour ne jamais les masquer.
 */
export const routesJeux = () => [
    ecran('/jeux', <Jeux />),
    ecran('/jeux/terminal-linux', <JeuTerminal />),
    ecran('/jeux/sessions/:id', <SessionJeu />),
    ecran('/jeux/session/:code', <RejoindreJeu />),
    ecran('/jeux/direct/:id', <JeuEnDirect />),
    ecran('/jeux/devoirs-fichier', <DevoirsFichier />),
    ecran('/jeux/devoirs-fichier/:id', <DevoirFichier />),
    ecran('/jeux/devoirs/:id', <DevoirJouer />),
    ecran('/jeux/:code', <JeuSimulation />),
];
