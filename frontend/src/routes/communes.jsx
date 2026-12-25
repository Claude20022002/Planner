/**
 * Routes communes à tout compte connecté (annonces reçues, notifications, paramètres, Carrière, emploi du
 * temps mensuel) et pages gardées par droit qui servent plusieurs applications (évaluations, double
 * authentification). ADM-01 lot d : les gardes lisent DROITS_PAGES.
 */
import { lazy } from 'react';
import VersTableau from '../components/espaces/VersTableau';
import { AppPage } from './enveloppes';
import { connecte, garde, gardees } from './gardes';

const Notifications = lazy(() => import('../pages/Notifications'));
const Annonces = lazy(() => import('../pages/Annonces'));
const ProjetsFiliere = lazy(() => import('../pages/ProjetsFiliere'));
const EvaluationsMaquette = lazy(() => import('../pages/EvaluationsMaquette'));
const EvaluationsParametres = lazy(() => import('../pages/EvaluationsParametres'));
const EvaluationsGestion = lazy(() => import('../pages/EvaluationsGestion'));
const EvaluationsJury = lazy(() => import('../pages/EvaluationsJury'));
const EvaluationsSaisie = lazy(() => import('../pages/EvaluationsSaisie'));
const MesResultats = lazy(() => import('../pages/MesResultats'));
// Offres de stage (STA-01), Espace Carrière (STA-03), annuaire des anciens (STA-04), conventions (STA-02)
const OffresStage = lazy(() => import('../pages/offres-stage/OffresStage'));
const AvisStage = lazy(() => import('../pages/avis-stage/AvisStage'));
const IdeesProjet = lazy(() => import('../pages/avis-stage/IdeesProjet'));
const Annuaire = lazy(() => import('../pages/anciens/Annuaire'));
const MaFicheAncien = lazy(() => import('../pages/anciens/MaFiche'));
const Conventions = lazy(() => import('../pages/conventions-stage/Conventions'));
const Parametres = lazy(() => import('../pages/Parametres'));
const Securite = lazy(() => import('../pages/Securite'));
const EdtMensuel = lazy(() => import('../pages/EdtMensuel'));

/** Pages ouvertes à tout compte connecté, dans l'enveloppe des pages. */
const ouvertes = [
  ['/notifications', Notifications],
  ['/annonces', Annonces],
  ['/annonces/:id', Annonces],
  ['/projets-filiere/:id?', ProjetsFiliere],
  ['/offres-stage', OffresStage],
  ['/avis-stage', AvisStage],
  ['/idees-projet', IdeesProjet],
  ['/anciens', Annuaire],
  ['/anciens/ma-fiche', MaFicheAncien],
  ['/conventions-stage', Conventions],
  ['/parametres', Parametres],
  ['/emploi-du-temps/mensuel', EdtMensuel],
];

/** Routes communes, à placer telles quelles dans <Routes>. */
export const routesCommunes = () => [
  ...ouvertes.map(([path, Page]) => connecte(path, <AppPage><Page /></AppPage>)),
  ...gardees([
    ['/evaluations/maquette/:id?', EvaluationsMaquette],
    ['/evaluations/parametres', EvaluationsParametres],
    ['/evaluations/gestion/:id?', EvaluationsGestion],
    ['/evaluations/jury/:id?', EvaluationsJury],
    ['/evaluations/saisie/:contexte?/:id?', EvaluationsSaisie],
    ['/mes-resultats/:id?', MesResultats],
  ]),
  // Double authentification : page autonome, sans le menu (obligatoire pour le personnel)
  garde('/securite', <Securite />),
  // Entrée depuis les autres espaces (StudyLib, ClassQuiz)
  connecte('/tableau', <VersTableau />),
];
