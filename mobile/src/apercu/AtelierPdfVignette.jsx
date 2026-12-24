// Rôle : monte le moteur pdf.js d'une vignette quand un rendu de première page est demandé ; un seul hôte, transmis s'il disparaît.
import { useEffect, useRef, useState } from 'react';
import { abandonnerRenduPdf, finirRenduPdf, souscrirePdf } from './atelierPdf';

let hote = null;
const montes = new Set();
const ecouteursHote = new Set();

const prevenirHote = () => {
  for (const ecouter of ecouteursHote) ecouter();
};

/** Choisit un hôte parmi les ateliers encore montés. */
const elireHote = () => {
  if (hote && montes.has(hote)) return;
  hote = montes.size ? montes.values().next().value : null;
  prevenirHote();
};

/** Tests : oublier les hôtes restés d'un rendu précédent. */
export const reinitialiserHotesPdf = () => {
  hote = null;
  montes.clear();
};

export default function AtelierPdfVignette() {
  const id = useRef({});
  const [mien, setMien] = useState(false);
  const [travail, setTravail] = useState(null);

  useEffect(() => {
    const moi = id.current;
    montes.add(moi);
    elireHote();
    const maj = () => setMien(hote === moi);
    maj();
    ecouteursHote.add(maj);
    const stop = souscrirePdf(setTravail);
    return () => {
      stop();
      ecouteursHote.delete(maj);
      montes.delete(moi);
      if (hote === moi) {
        abandonnerRenduPdf();
        hote = null;
      }
      elireHote();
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
