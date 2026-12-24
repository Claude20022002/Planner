import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useTitreOnglet from '../../hooks/useTitreOnglet';
import { ARRIVEE } from '../../routes/arrivee';

/**
 * Page fermée à ce compte (ADM-01 lot d, Q4 ; UIX-14 § 4.5) : le message et le retour à la grille, au lieu du
 * renvoi silencieux. La page demandée n'est pas montée : aucune de ses données n'est lue.
 */
export default function AccesRefuse() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  useTitreOnglet(t('applications.accesRefuse.titre'));
  return (
    <Box component="main" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 2, px: 2, textAlign: 'center' }}>
      <Typography component="h1" variant="h5" fontWeight={600}>{t('applications.accesRefuse.titre')}</Typography>
      <Button variant="contained" onClick={() => navigate(ARRIVEE)}>{t('applications.accesRefuse.retour')}</Button>
    </Box>
  );
}
