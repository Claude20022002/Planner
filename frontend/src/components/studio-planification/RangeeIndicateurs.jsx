/**
 * Rangée des quatre indicateurs du studio (EDT-09 E3b, avenant § 4.4). Recalculée à chaque pas, annoncée en
 * `role="status"`. « Séances placées » attend l'unité du chef : le chiffre n'est pas inventé.
 */
import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

function Indicateur({ nom, valeur, aide }) {
  return (
    <Box sx={{ minInlineSize: '8rem' }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{nom}</Typography>
      <Typography variant="h6" component="p">{valeur}</Typography>
      {aide && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{aide}</Typography>}
    </Box>
  );
}

export default function RangeeIndicateurs({ chiffres }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.indicateurs' });
  if (!chiffres) return null;
  const placees = chiffres.seancesPlacees?.pret ? chiffres.seancesPlacees.affiche : t('placeesAttente');
  const charge = t('chargeValeur', { dans: chiffres.charge.dans, total: chiffres.charge.total });
  return (
    <Stack
      component="section" aria-label={t('region')} role="status"
      direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap
      sx={{ flexWrap: 'wrap', paddingBlock: 1 }}
    >
      <Indicateur nom={t('placees')} valeur={placees} aide={t('placeesAide')} />
      <Indicateur nom={t('conflits')} valeur={String(chiffres.conflits)} />
      <Indicateur nom={t('charge')} valeur={charge} />
      <Indicateur nom={t('changements')} valeur={String(chiffres.changements)} />
    </Stack>
  );
}
