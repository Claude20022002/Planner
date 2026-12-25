/**
 * Barre d'état du studio (EDT-09 E2) : la seule zone `role="status"` de la page, présente vide dès le rendu
 * (guide `accessibility`, § 8), puis le texte posé ensuite. Elle annonce le résultat d'une lecture, jamais
 * « Chargement… » (question 10) ; à l'étape du verdict, elle dira la raison du créneau atteint.
 */
import { Box } from '@mui/material';

export default function BarreEtat({ message }) {
  return (
    <Box
      role="status"
      sx={{
        minBlockSize: 32, paddingInline: 1.5, paddingBlock: 0.5, borderBlockStart: 1, borderColor: 'divider',
        color: 'text.secondary', typography: 'body2',
      }}
    >
      {message}
    </Box>
  );
}
