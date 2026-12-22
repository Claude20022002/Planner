// Rôle : monte le moteur pdf.js d'une vignette quand un rendu de première page est demandé ; un seul à la fois.
import { useEffect, useRef, useState } from 'react';
import { finirRenduPdf, souscrirePdf } from './atelierPdf';

let hote = null;

export default function AtelierPdfVignette() {
  const id = useRef({});
  const [mien, setMien] = useState(false);
  const [travail, setTravail] = useState(null);

  useEffect(() => {
    const moi = id.current;
    if (!hote) hote = moi;
    setMien(hote === moi);
    const stop = souscrirePdf(setTravail);
    return () => {
      stop();
      if (hote === moi) hote = null;
    };
  }, []);

  if (!mien || !travail) return null;
  // Chargé seulement au rendu : les tests d'écran n'embarquent pas le module natif de la WebView.
  const MoteurPdfVignette = require('./MoteurPdfVignette').default;
  return (
    <MoteurPdfVignette
      fichier={travail.fichier}
      onPret={(image) => finirRenduPdf(image)}
      onErreur={(erreur) => finirRenduPdf(null, erreur)}
    />
  );
}
