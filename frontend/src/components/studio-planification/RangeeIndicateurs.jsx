/**
 * Rangée des quatre indicateurs du studio (EDT-09 E3b, avenant § 4.4). Recalculée à chaque pas ; la barre d'état,
 * seule zone `role="status"`, en annonce le résumé (A2, resumeIndicateurs.js). Premier chiffre : heures placées
 * sur heures prévues. L'explication reste visible sous chaque chiffre (RI-38) : les indicateurs ne prennent pas
 * le focus, ce ne sont pas des commandes (A3, 24 déc.).
 */
import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { valeurPlacees } from './resumeIndicateurs.js';

function Indicateur({ nom, valeur, aide }) {
  return (
    <Box sx={{ minInlineSize: '8rem' }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{nom}</Typography>
      <Typography variant="h6" component="p">{valeur}</Typography>
      {aide && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{aide}</Typography>}
    </Box>
  );
}

export default function RangeeIndicateurs({ chiffres, vue }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.indicateurs' });
  const { t: tStudio } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  if (!chiffres) return null;
  const placees = valeurPlacees(tStudio, i18n.language, chiffres, vue);
  const charge = t('chargeValeur', { dans: chiffres.charge.dans, total: chiffres.charge.total });
  return (
    <Stack
      component="section" aria-label={t('region')}
      direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap
      sx={{ flexWrap: 'wrap', paddingBlock: 1 }}
    >
      <Indicateur nom={t('placees')} valeur={placees} aide={t('placeesAide')} />
      <Indicateur nom={t('conflits')} valeur={String(chiffres.conflits)} aide={t('conflitsAide')} />
      <Indicateur nom={t('charge')} valeur={charge} aide={t('chargeAide')} />
      <Indicateur nom={t('changements')} valeur={String(chiffres.changements)} aide={t('changementsAide')} />
    </Stack>
  );
}
