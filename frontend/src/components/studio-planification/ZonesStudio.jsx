/**
 * Zones du studio en lecture (EDT-09 E2, question 6 et question 9) : le bandeau et la grille, deux régions nommées
 * par leur titre visible (`aria-labelledby`), puis la barre d'état. Trois zones au plus en E2 ; le `main` est
 * celui de la mise en page. La zone de la grille porte `aria-busy` pendant une lecture.
 */
import { useId } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import BarreEtat from './BarreEtat.jsx';

export default function ZonesStudio({ bandeau, grille, occupe, message }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  const idBandeau = useId();
  const idGrille = useId();
  return (
    <Paper variant="outlined" sx={{ display: 'grid', gridTemplateRows: 'auto 1fr auto', minInlineSize: 0 }}>
      <Box component="section" aria-labelledby={idBandeau} sx={{ padding: 2, borderBlockEnd: 1, borderColor: 'divider' }}>
        {bandeau(idBandeau)}
      </Box>
      <Box component="section" aria-labelledby={idGrille} aria-busy={occupe || undefined} sx={{ padding: 2, minInlineSize: 0 }}>
        <Typography id={idGrille} component="h2" variant="subtitle1" sx={{ marginBlockEnd: 1 }}>
          {t('zones.grille')}
        </Typography>
        {grille(idGrille)}
      </Box>
      <BarreEtat message={message} />
    </Paper>
  );
}
