/** Bandeau d'un cours (COU-16) : son nom et son groupe sur le bleu nuit de la charte, avec un motif dans sa couleur ; aucune image téléchargée. */
import { Box, Typography } from '@mui/material';
import { couleurs as charte } from '../../../../shared/charte/index.js';
import { couleurCours } from '../../../../shared/cours/flux.js';

/** Deux ronds et une bande, du côté de la fin ; caché au lecteur d'écran */
function Motif({ couleur }) {
  return (
    <Box component="svg" aria-hidden="true" viewBox="0 0 220 120" preserveAspectRatio="xMaxYMid slice" sx={{ position: 'absolute', insetBlock: 0, insetInlineEnd: 0, inlineSize: 224, blockSize: '100%', '[dir="rtl"] &': { transform: 'scaleX(-1)' } }}>
      <circle cx={190} cy={20} r={62} fill={couleur} opacity={0.75} />
      <circle cx={128} cy={104} r={34} fill={couleur} opacity={0.4} />
      <path d="M92 0h22L62 120H40z" fill={charte.blanc} opacity={0.07} />
    </Box>
  );
}

export default function Bandeau({ cours }) {
  const groupes = cours.classes.map((c) => c.nom_groupe).filter(Boolean).join(', ');
  return (
    <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '20px', minBlockSize: 116, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 0.5, paddingInline: 2.5, paddingBlock: 2, bgcolor: charte['bleu-nuit'] }}>
      <Motif couleur={couleurCours(cours)} />
      <Typography variant="h1" component="h2" sx={{ position: 'relative', color: charte.blanc, maxInlineSize: '80%', overflowWrap: 'anywhere' }}>{cours.nom_cours}</Typography>
      {groupes && <Typography sx={{ position: 'relative', color: charte['bleu-pale'], maxInlineSize: '80%', overflowWrap: 'anywhere' }}>{groupes}</Typography>}
    </Box>
  );
}
