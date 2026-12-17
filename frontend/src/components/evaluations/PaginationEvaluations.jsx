// Pagination des listes filtrées par le serveur.
import { Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function PaginationEvaluations({ donnees, changer, bloquee = false }) {
  const { t } = useTranslation('translation', { keyPrefix: 'evaluations' });
  const { page, limite, total } = donnees;
  const pages = Math.max(1, Math.ceil(total / limite));
  if (page <= 1 && pages <= 1) return null;
  return <Stack component="nav" aria-label={t('pagination')} direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
    <Button sx={{ minBlockSize: 44 }} disabled={bloquee || page <= 1} onClick={() => changer(Math.min(page - 1, pages))}>{t('precedente')}</Button>
    <Typography role="status">{t('page', { page, pages })}</Typography>
    <Button sx={{ minBlockSize: 44 }} disabled={bloquee || page >= pages} onClick={() => changer(page + 1)}>{t('suivante')}</Button>
  </Stack>;
}
