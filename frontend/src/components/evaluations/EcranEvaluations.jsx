// Cadre du tableau de bord avec un retour et un titre accessibles.
import { Button, Stack } from '@mui/material';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';

export default function EcranEvaluations({ retour, children }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { user } = useAuth();
  return <DashboardLayout>
    <Stack key={user?.id_user} spacing={3} sx={{ maxInlineSize: '58rem', marginInline: 'auto', paddingBlock: 2, minInlineSize: 0, overflowWrap: 'anywhere' }}>
      {retour && <Button component={Link} to={retour} sx={{ alignSelf: 'start', minBlockSize: 44 }}>{t('retour')}</Button>}
      {children}
    </Stack>
  </DashboardLayout>;
}
