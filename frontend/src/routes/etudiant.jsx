/**
 * Routes du Portail étudiant (ADM-01 lot d) : ses pages « soi », ouvertes par le rôle `etudiant` (Q3), et ses
 * absences par le droit de dépôt. Chacune nomme sa page dans DROITS_PAGES.
 */
import { lazy } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { JUSTIFICATIFS_ACTIFS } from '../../../shared/fonctions.js';
import { CalendarPage } from './enveloppes';
import { gardees } from './gardes';

const EmploiDuTempsEtudiant = lazy(() => import('../pages/emploi-du-temps/EmploiDuTempsEtudiant'));
const Presence = lazy(() => import('../pages/Presence'));
const MesCours = lazy(() => import('../pages/MesCours'));
const AFaire = lazy(() => import('../pages/AFaire'));
const CoursEtudiant = lazy(() => import('../pages/CoursEtudiant'));
const QuizEtudiant = lazy(() => import('../pages/studio/Quiz'));
const DirectJoueur = lazy(() => import('../pages/studio/DirectJoueur'));
const Epreuve = lazy(() => import('../pages/studio/Epreuve'));
const RepondreQuestionnaire = lazy(() => import('../pages/studio/RepondreQuestionnaire'));
const MesExamens = lazy(() => import('../pages/MesExamens'));
const MesAbsences = lazy(() => import('../pages/MesAbsences'));

/** Routes du Portail étudiant, à placer telles quelles dans <Routes>. */
export const routesEtudiant = () => [
  ...gardees([['/emploi-du-temps/etudiant', EmploiDuTempsEtudiant]], CalendarPage),
  ...gardees([
    ['/presence', Presence],
    ['/mes-cours', MesCours],
    ['/mes-cours/a-faire', AFaire],
    // Les notifications déjà envoyées portent cette adresse : elle reste celle d'une classe du cours
    ['/mes-cours/:idCours/:idGroupe', CoursEtudiant],
    // Deux accès, sur téléphone comme sur ordinateur : le code, ou le QR (/quiz/code/…)
    ['/quiz', QuizEtudiant],
    ['/quiz/code/:code', QuizEtudiant],
    ['/quiz/direct/:id', DirectJoueur],
    ['/quiz/questionnaire/:id', RepondreQuestionnaire],
    // L'enseignant y passe l'aperçu de ses propres quiz
    ['/quiz/tentative/:id', Epreuve],
    ['/mes-examens', MesExamens],
    ...(JUSTIFICATIFS_ACTIFS ? [['/mes-absences', MesAbsences]] : []),
  ]),
  // La notification d'une décision pointe vers « /absences » (serveur, téléphone) : le site l'envoie sur sa page
  ...(JUSTIFICATIFS_ACTIFS ? [<Route key="/absences" path="/absences" element={<Navigate to="/mes-absences" replace />} />] : []),
];
