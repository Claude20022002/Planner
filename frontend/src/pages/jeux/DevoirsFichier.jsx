/**
 * Liste des devoirs fichier en adresse directe (COU-02, lot b).
 * Le même panneau est aussi sur Activités, pour le prof. L'étudiant va à « À faire », sa seule liste (COU-16).
 * Drapeau éteint : retour.
 */
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import PageHeader from '../../design-system/components/PageHeader';
import ZoneDevoirsFichier from '../../components/devoirsFichier/ZoneDevoirsFichier';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../shared/fonctions.js';
import { useAuth } from '../../contexts/AuthContext';

export default function DevoirsFichier() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const enseignant = user?.role === 'enseignant';
  if (!DEVOIRS_FICHIER_ACTIFS) return <Navigate to={enseignant ? '/jeux' : '/mes-cours'} replace />;
  if (!enseignant) return <Navigate to="/mes-cours/a-faire" replace />;
  return (
    <DashboardLayout>
      <PageHeader title={t('devoirsFichier.titre')} />
      <ZoneDevoirsFichier />
    </DashboardLayout>
  );
}
