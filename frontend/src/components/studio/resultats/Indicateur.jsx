import { Paper, Typography } from '@mui/material';

/** Rôle : un chiffre des résultats d'un quiz et son libellé ; un tiret quand il n'est pas connu. */
export default function Indicateur({ libelle, valeur }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="p">
        {libelle}
      </Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{valeur ?? '—'}</Typography>
    </Paper>
  );
}
