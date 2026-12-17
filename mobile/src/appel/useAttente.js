import { useEffect, useState } from 'react';
import { DELAI_SQUELETTE_MS, doitMontrerSquelette } from './attente';

/**
 * Vrai quand `chargement` dure depuis le seuil : l'écran montre alors son squelette (RI-35). Le
 * minuteur repart de zéro à chaque changement de `chargement` (nouvelle lecture, retour du réseau),
 * pour que chaque attente repasse par son seuil.
 */
export default function useAttente(chargement, delai = DELAI_SQUELETTE_MS) {
  const [ecoule, setEcoule] = useState(0);

  useEffect(() => {
    if (!chargement) return undefined;
    const debut = Date.now();
    const minuteur = setTimeout(() => setEcoule(Math.max(delai, Date.now() - debut)), delai);
    return () => {
      clearTimeout(minuteur);
      setEcoule(0);
    };
  }, [chargement, delai]);

  return doitMontrerSquelette(chargement, ecoule);
}