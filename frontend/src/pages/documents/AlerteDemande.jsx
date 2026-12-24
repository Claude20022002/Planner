// Rôle : page ouverte depuis l'alerte d'une demande : le suivi de l'enseignant ou celui de l'étudiant, selon le compte.
import { lazy } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const MesDemandes = lazy(() => import('./MesDemandes'));
const MesDemandesEnseignant = lazy(() => import('./MesDemandesEnseignant'));

export default function AlerteDemande() {
  const { user } = useAuth();
  if (user?.role === 'enseignant') return <MesDemandesEnseignant depuisAlerte />;
  return <MesDemandes depuisAlerte />;
}
