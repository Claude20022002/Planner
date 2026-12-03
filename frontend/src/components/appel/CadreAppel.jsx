/** En-tête commun et entrée vers la préparation ou l’appel officiel. */
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowBack } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import ModeAppelHorsLigne from './ModeAppelHorsLigne';

export default function CadreAppel({ id, children }) {
  const [parametres] = useSearchParams();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const compte = user?.role === 'enseignant' ? String(user.id_user) : null;
  return (
    <DashboardLayout>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/mes-classes')} sx={{ mb: 1 }}>{t('appel.retour')}</Button>
      <Typography variant="h1" component="h2" sx={{ mb: 0.5 }}>{t('appel.titre')}</Typography>
      <ModeAppelHorsLigne key={`${compte}/${id}`} id={Number(id)} compte={compte} direct={parametres.has('hors-ligne')}>
        {children}
      </ModeAppelHorsLigne>
    </DashboardLayout>
  );
}
