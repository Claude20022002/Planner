/** Enveloppes des pages : Suspense et squelette adapté à la page pendant son chargement. */
import { Suspense } from 'react';
import PageSkeleton from '../components/common/PageSkeleton';
import AuthSkeleton from '../components/common/AuthSkeleton';

/** Pages publiques (connexion, mot de passe…) : squelette léger centré. */
export function PublicPage({ children }) {
  return <Suspense fallback={<AuthSkeleton />}>{children}</Suspense>;
}

/** Pages de l'application : squelette du tableau de bord. */
export function AppPage({ children }) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>;
}

/** Emplois du temps : squelette avec l'indice du calendrier (FullCalendar chargé à part). */
export function CalendarPage({ children }) {
  return <Suspense fallback={<PageSkeleton hint="Chargement du calendrier..." />}>{children}</Suspense>;
}
