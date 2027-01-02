/**
 * Une section de l'onglet « Problèmes » (EDT-09 P2) : un titre de niveau 3 avec son compte à droite, puis la liste
 * de ses problèmes (ignorés en bas, déjà rangés par `filtre.js`).
 */
import { Box, Stack, Typography } from '@mui/material';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { compteDe } from './phrases.js';
import LigneProbleme from './LigneProbleme.jsx';

export default function SectionProblemes({ section, ctx, actions, onIgnorer, aFocaliser }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.problemes' });
  const idTitre = useId();
  return (
    <Box component="section" aria-labelledby={idTitre} sx={{ marginBlock: 2 }}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Typography variant="h6" component="h3" id={idTitre}>{t(`sections.${section.cle}`)}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{compteDe(section, ctx)}</Typography>
      </Stack>
      <Box component="ul" sx={{ margin: 0, padding: 0 }}>
        {section.problemes.map((p) => (
          <LigneProbleme key={p.id} probleme={p} ctx={ctx} actions={actions} onIgnorer={onIgnorer} aFocaliser={aFocaliser} />
        ))}
      </Box>
    </Box>
  );
}
