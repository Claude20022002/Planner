/**
 * Volet des changements du studio (EDT-09 E3b) : chaque carte, avant, après, verdict, retirer.
 * Le mot à l'écran est « Changements » (avenant nOS) ; le code garde `lot`.
 */
import { Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

const ligneHoraire = (t, etat) => [etat?.date_seance, etat?.id_creneau != null ? t('creneau', { id: etat.id_creneau }) : null]
  .filter(Boolean).join(' · ');

export default function VoletLot({ lot, libelles, peutEcrire, onRetirer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.lot' });
  const cartes = lot?.cartes ?? [];
  return (
    <Box component="section" aria-label={t('region', { count: cartes.length })} sx={{ minInlineSize: 0 }}>
      <Typography component="h2" variant="subtitle1" sx={{ marginBlockEnd: 1 }}>{t('titre', { count: cartes.length })}</Typography>
      {cartes.length === 0 && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('vide')}</Typography>}
      <Stack spacing={1}>
        {cartes.map((c) => {
          const cours = libelles?.cours?.[c.seance?.avant?.id_cours];
          return (
            <Box key={c.id} sx={{ padding: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{cours?.nom ?? t('seance', { id: c.seance.id })}</Typography>
              <Typography variant="caption" component="p">{t('avant', { valeur: ligneHoraire(t, c.seance.avant) })}</Typography>
              <Typography variant="caption" component="p">
                {t('apres', { valeur: ligneHoraire(t, { ...c.seance.avant, ...c.apres }) })}
              </Typography>
              {c.verdict && <Typography variant="caption" component="p">{t(`verdict.${c.verdict}`, { defaultValue: c.verdict })}</Typography>}
              {c.marque && <Typography variant="caption" component="p">{t(`marque.${c.marque}`)}</Typography>}
              {c.forcer && <Typography variant="caption" component="p">{t('force')}</Typography>}
              {peutEcrire && (
                <Button variant="outlined" onClick={() => onRetirer(c.id)} sx={{ marginBlockStart: 1, minBlockSize: 44 }}>
                  {t('retirer')}
                </Button>
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
