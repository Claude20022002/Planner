/**
 * Barre de suivi du studio (EDT-09 E3b) : compte des changements, Annuler, Tout vider, « Appliquer n changements ».
 * Une seule action pleine : Appliquer (RI-01). Rien pour un compte sans `planning.ecrire`.
 */
import { Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function BarreSuivi({ nombre, peutAnnuler, onAnnuler, onVider, onAppliquer, occupe }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.suivi' });
  if (!nombre) return null;
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }} spacing={1} useFlexGap
      sx={{ alignItems: { sm: 'center' }, flexWrap: 'wrap', padding: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}
      role="region" aria-label={t('region')}
    >
      <Typography variant="body2" sx={{ flexGrow: 1 }}>{t('compte', { count: nombre })}</Typography>
      <Button variant="outlined" onClick={onAnnuler} disabled={!peutAnnuler} sx={{ minBlockSize: 44 }}>{t('annuler')}</Button>
      <Button variant="outlined" onClick={onVider} sx={{ minBlockSize: 44 }}>{t('vider')}</Button>
      <Button variant="contained" onClick={onAppliquer} disabled={occupe} sx={{ minBlockSize: 44 }}>
        {occupe ? t('envoi') : t('appliquer', { count: nombre })}
      </Button>
    </Stack>
  );
}
