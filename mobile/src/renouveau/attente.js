// Rôle : attente du renouveau (RI-35) : rien avant une seconde, puis le squelette de la forme finale.
// La décision est une fonction pure, testable ; le hook la branche sur l'état de chargement de l'écran.
import { useEffect, useState } from 'react';
import { SEUIL_SQUELETTE_MS } from './jetons';

/** Faut-il montrer le squelette ? `charge` : la lecture est en cours ; `depasse` : le seuil est passé */
export const montrerSquelette = (charge, depasse) => Boolean(charge) && Boolean(depasse);

/**
 * Vrai quand le chargement dure depuis plus d'une seconde. La remise à zéro est dans la fonction de
 * nettoyage de l'effet : un écran qui recharge ne garde pas le squelette d'une lecture précédente.
 */
export function useSquelette(charge, seuil = SEUIL_SQUELETTE_MS) {
  const [depasse, setDepasse] = useState(false);
  useEffect(() => {
    if (!charge) return undefined;
    const minuterie = setTimeout(() => setDepasse(true), seuil);
    return () => {
      clearTimeout(minuterie);
      setDepasse(false);
    };
  }, [charge, seuil]);
  return montrerSquelette(charge, depasse);
}
