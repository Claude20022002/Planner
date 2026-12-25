/**
 * Routes de l'Espace enseignant (ADM-01 lot d) : l'enseignant et l'intervenant (Q5), l'appel et le Studio quiz.
 * Chacune s'ouvre par les droits de sa page (DROITS_PAGES) ; les pages « soi », par le rôle (Q3).
 */
import { lazy } from 'react';
import { CalendarPage } from './enveloppes';
import { gardees } from './gardes';

const EmploiDuTempsEnseignant = lazy(() => import('../pages/emploi-du-temps/EmploiDuTempsEnseignant'));
const MesAffectations = lazy(() => import('../pages/MesAffectations'));
const MesClasses = lazy(() => import('../pages/MesClasses'));
const EspaceClasse = lazy(() => import('../pages/EspaceClasse'));
const Appel = lazy(() => import('../pages/Appel'));
const MesServices = lazy(() => import('../pages/MesServices'));
const Disponibilites = lazy(() => import('../pages/Disponibilites'));
const DemandesReport = lazy(() => import('../pages/DemandesReport'));
const MesQuiz = lazy(() => import('../pages/studio/MesQuiz'));
const EditeurQuiz = lazy(() => import('../pages/studio/EditeurQuiz'));
const ResultatsQuiz = lazy(() => import('../pages/studio/Resultats'));
const DirectProjection = lazy(() => import('../pages/studio/DirectProjection'));

/** Routes de l'Espace enseignant, à placer telles quelles dans <Routes>. */
export const routesEnseignant = () => [
  ...gardees([['/emploi-du-temps/enseignant', EmploiDuTempsEnseignant]], CalendarPage),
  ...gardees([
    ['/mes-affectations', MesAffectations],
    ['/mes-classes', MesClasses],
    // Espace de cours d'une classe : supports en sections (docs/archives/plans/espace-de-cours.md)
    ['/mes-classes/:idCours/:idGroupe', EspaceClasse],
    ['/appel/:id', Appel],
    ['/mes-services', MesServices],
    ['/disponibilites', Disponibilites],
    ['/demandes-report', DemandesReport],
    ['/studio-quiz', MesQuiz],
    ['/studio-quiz/passations/:id', ResultatsQuiz],
    // Quiz en direct : l'enseignant projette, l'étudiant joue (lot SC-1b)
    ['/studio-quiz/direct/:id', DirectProjection],
    ['/studio-quiz/:id', EditeurQuiz],
  ]),
];
