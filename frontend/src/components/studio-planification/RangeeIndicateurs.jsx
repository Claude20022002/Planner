/**
 * Rangée des quatre indicateurs du studio (EDT-09 E3b, avenant § 4.4). Recalculée à chaque pas, annoncée en
 * `role="status"`. Premier chiffre : heures placées sur heures prévues. L'explication se lit au focus et reste
 * visible (RI-38).
 */
import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { placeesSansObjet } from './indicateurs.js';

const heuresLues = (n, langue) => (n == null ? '' : new Intl.NumberFormat(langue, { maximumFractionDigits: 2 }).format(n));
const focusVisible = { '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 } };

function Indicateur({ nom, valeur, aide, idAide }) {
  return (
    <Box tabIndex={0} aria-describedby={idAide} sx={{ minInlineSize: '8rem', ...focusVisible }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{nom}</Typography>
      <Typography variant="h6" component="p">{valeur}</Typography>
      {aide && <Typography id={idAide} variant="caption" sx={{ color: 'text.secondary' }}>{aide}</Typography>}
    </Box>
  );
}

export default function RangeeIndicateurs({ chiffres, vue }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification.indicateurs' });
  if (!chiffres) return null;
  const p = chiffres.seancesPlacees ?? {};
  const placees = placeesSansObjet(vue)
    ? t('placeesSalle')
    : p.heures_prevues != null
      ? t('placeesValeur', { placees: heuresLues(p.heures_placees, i18n.language), prevues: heuresLues(p.heures_prevues, i18n.language) })
      : t('placeesSansPrevu', { placees: heuresLues(p.heures_placees ?? 0, i18n.language) });
  const charge = t('chargeValeur', { dans: chiffres.charge.dans, total: chiffres.charge.total });
  return (
    <Stack
      component="section" aria-label={t('region')} role="status"
      direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap
      sx={{ flexWrap: 'wrap', paddingBlock: 1 }}
    >
      <Indicateur nom={t('placees')} valeur={placees} aide={t('placeesAide')} idAide="studio-aide-placees" />
      <Indicateur nom={t('conflits')} valeur={String(chiffres.conflits)} aide={t('conflitsAide')} idAide="studio-aide-conflits" />
      <Indicateur nom={t('charge')} valeur={charge} aide={t('chargeAide')} idAide="studio-aide-charge" />
      <Indicateur nom={t('changements')} valeur={String(chiffres.changements)} aide={t('changementsAide')} idAide="studio-aide-changements" />
    </Stack>
  );
}
