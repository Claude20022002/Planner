/** Alterne les deux illustrations décoratives à chaque chargement du document. */
import { useEffect, useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import etudiantSurUnLivre from '../../assets/connexion/etudiant-sur-un-livre.webp';
import planningPartage from '../../assets/connexion/planning-partage.webp';

const CLE_ILLUSTRATION = 'planner:illustration-connexion';
let illustrationDuChargement;

function choisirIllustration() {
  if (illustrationDuChargement) return illustrationDuChargement;

  try {
    return localStorage.getItem(CLE_ILLUSTRATION) === 'livre' ? 'planning' : 'livre';
  } catch {
    return 'livre';
  }
}

export default function IllustrationConnexion() {
  const [illustration] = useState(choisirIllustration);
  const surOrdinateur = useMediaQuery((theme) => theme.breakpoints.up('md'), { noSsr: true });

  useEffect(() => {
    illustrationDuChargement = illustration;
    try {
      localStorage.setItem(CLE_ILLUSTRATION, illustration);
    } catch {
      // L'illustration reste visible lorsque le navigateur bloque le stockage.
    }
  }, [illustration]);

  if (!surOrdinateur) return null;

  return (
    <Box
      component="img"
      src={illustration === 'livre' ? etudiantSurUnLivre : planningPartage}
      alt=""
      width={1024}
      height={1024}
      sx={{ display: 'block', width: '100%', minWidth: 0, maxWidth: 480, height: 'auto', mx: 'auto' }}
    />
  );
}
