/** Chemin « Mes cours / … » en haut d'un cours et d'« À faire » (COU-16) : le retour à la liste. */
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Breadcrumbs, Link, Typography } from '@mui/material';

export default function CheminCours({ page }) {
  const { t } = useTranslation();
  return (
    <Breadcrumbs aria-label={t('coursEtudiant.cheminDePage')} sx={{ marginBlockEnd: 1 }}>
      <Link component={RouterLink} to="/mes-cours" underline="hover" sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', minBlockSize: 32 }}>{t('coursEtudiant.titre')}</Link>
      {page && <Typography aria-current="page" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{page}</Typography>}
    </Breadcrumbs>
  );
}
