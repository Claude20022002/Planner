/** Pastille d'un cours (COU-16) : son initiale sur sa couleur, celle de l'emploi du temps. Décorative : le nom est toujours écrit à côté. */
import { Box } from '@mui/material';
import { couleurs as charte } from '../../../../shared/charte/index.js';
import { couleurCours, initialeCours } from '../../../../shared/cours/flux.js';

/** `cours` : { code_cours, id_cours, nom_cours } */
export default function Pastille({ cours }) {
  return (
    <Box aria-hidden="true" style={{ backgroundColor: couleurCours(cours) }} sx={{ inlineSize: 44, blockSize: 44, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center', color: charte.blanc, fontSize: 20, fontWeight: 700 }}>
      {initialeCours(cours.nom_cours)}
    </Box>
  );
}
