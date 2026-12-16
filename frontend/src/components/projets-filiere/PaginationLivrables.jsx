// Pagination des recherches d'étudiants et du suivi privé.
import { Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { cible } from './modeleLivrables';

export default function PaginationLivrables({ donnees, surPage }) {
  const { t } = useTranslation();
  const { page, limite, total } = donnees;
  const pages = Math.max(1, Math.ceil(total / limite));
  if (pages === 1 && page === 1) return null;
  return <Stack direction="row" alignItems="center" useFlexGap flexWrap="wrap" spacing={1}>
    <Button sx={cible} disabled={page === 1} onClick={() => surPage(Math.min(page - 1, pages))}>{t('projetsFiliere.precedente')}</Button>
    <Typography role="status">{t('projetsFiliere.page', { page, pages })}</Typography>
    <Button sx={cible} disabled={page >= pages} onClick={() => surPage(page + 1)}>{t('projetsFiliere.suivante')}</Button>
  </Stack>;
}
