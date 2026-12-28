/** Une partie d'une page de l'étudiant (COU-16) : son titre facultatif, puis ses lignes dans un seul bloc. */
import { useId } from 'react';
import { Box, Typography } from '@mui/material';

/** Le bloc de lignes. `role="list"` : sans puce, Safari n'annonce plus une liste. */
export function Groupe({ children, ...props }) {
  return (
    <Box component="ul" role="list" {...props} sx={{ listStyle: 'none', margin: 0, padding: 0, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '16px' }}>
      {children}
    </Box>
  );
}

/** `precisions` : à droite du titre ; `texte` : dessous, sur toute la largeur */
export default function Partie({ titre, precisions, texte, children }) {
  const id = useId();
  return (
    <Box component="section" aria-labelledby={id}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 2, marginBlockEnd: 1 }}>
        <Typography id={id} variant="h3" sx={{ overflowWrap: 'anywhere' }}><bdi>{titre}</bdi></Typography>
        {precisions && <Typography variant="body2" color="text.secondary">{precisions}</Typography>}
      </Box>
      {texte && <Typography sx={{ marginBlockEnd: 1, maxInlineSize: '72ch', whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}><bdi>{texte}</bdi></Typography>}
      <Groupe>{children}</Groupe>
    </Box>
  );
}
