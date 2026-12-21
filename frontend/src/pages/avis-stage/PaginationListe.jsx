import { Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

/**
 * Pied de liste commun aux deux écrans de STA-03 : le total écrit, la page courante, et deux
 * boutons bornés — « Précédent » et « Suivant » sont désactivés aux extrémités (RI-08).
 */
export default function PaginationListe({ cle, pagination, chargement, surPage }) {
  const { t } = useTranslation();
  if (!pagination) return null;

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ mt: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {t(`avisStage.${cle}.total`, { count: pagination.total })}
      </Typography>
      {pagination.totalPages > 1 && (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ marginInlineStart: 'auto' }}>
          <Button
            size="small"
            variant="outlined"
            disabled={!pagination.hasPrev || chargement}
            onClick={() => surPage(pagination.page - 1)}
            sx={{ minHeight: 44 }}
          >
            {t(`avisStage.${cle}.precedent`)}
          </Button>
          <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
            {t(`avisStage.${cle}.page`, { page: pagination.page, pages: pagination.totalPages })}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            disabled={!pagination.hasNext || chargement}
            onClick={() => surPage(pagination.page + 1)}
            sx={{ minHeight: 44 }}
          >
            {t(`avisStage.${cle}.suivant`)}
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
