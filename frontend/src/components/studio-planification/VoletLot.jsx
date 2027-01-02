/**
 * Volet des changements du studio (EDT-09 E3b) : chaque carte, avant, après, verdict, retirer.
 * Le mot à l'écran est « Changements » (avenant nOS) ; le code garde `lot`. Avant et après : ligneLot.js.
 */
import { Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { decrireLigne } from './ligneLot.js';

export default function VoletLot({ lot, jeu, libelles, peutEcrire, onRetirer }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.lot' });
  const { t: tStudio, i18n } = useTranslation('translation', { keyPrefix: 'studioPlanification' });
  const ligne = (etat, autre) => decrireLigne({ etat, autre, jeu, libelles, langue: i18n.language, t: tStudio });
  const cartes = lot?.cartes ?? [];
  const seances = new Map((jeu?.seances ?? []).map((seance) => [seance.id_affectation, seance]));
  return (
    <Box component="section" aria-label={t('region', { count: cartes.length })} sx={{ minInlineSize: 0 }}>
      <Typography component="h2" variant="subtitle1" sx={{ marginBlockEnd: 1 }}>{t('titre', { count: cartes.length })}</Typography>
      {cartes.length === 0 && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('vide')}</Typography>}
      <Stack spacing={1}>
        {cartes.map((c) => {
          const cours = libelles?.cours?.[seances.get(c.seance.id)?.id_cours];
          const apres = { ...c.seance.avant, ...c.apres };
          return (
            <Box key={c.id} sx={{ padding: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{cours?.nom?.trim() || cours?.code?.trim() || t('seance')}</Typography>
              <Typography variant="caption" component="p">{t('avant', { valeur: ligne(c.seance.avant, apres) })}</Typography>
              <Typography variant="caption" component="p">
                {t('apres', { valeur: ligne(apres, c.seance.avant) })}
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
