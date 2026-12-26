/**
 * Détail déplié d'un problème (EDT-09 P2) : une ligne par sous-groupe, les séances nommées, puis toutes les
 * corrections qui ont un geste chez S2, en boutons de 44 px, jamais pleins (RI-01).
 */
import { Box, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { lignesDetail, seancesDuDetail } from './phrases.js';

export default function DetailProbleme({ id, probleme, ctx, actions }) {
  const { t } = useTranslation('translation', { keyPrefix: 'studioPlanification.problemes' });
  const lignes = [...lignesDetail(probleme, ctx), ...seancesDuDetail(probleme, ctx)];
  const corrections = probleme.corrections.filter((c) => typeof actions[c.action] === 'function');
  return (
    <Box id={id} sx={{ paddingInlineStart: 2, paddingBlock: 1 }}>
      {lignes.length > 0 && (
        <Box component="ul" sx={{ margin: 0, paddingInlineStart: 2 }}>
          {lignes.map((ligne, i) => <Typography component="li" variant="body2" key={i}>{ligne}</Typography>)}
        </Box>
      )}
      {corrections.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', marginBlockStart: 1 }}>
          {corrections.map((c) => (
            <Button key={c.action} variant="outlined" sx={{ minBlockSize: 44 }} onClick={() => actions[c.action](c.cible, probleme)}>
              {t(`actions.${c.action}`)}
            </Button>
          ))}
        </Stack>
      )}
    </Box>
  );
}
