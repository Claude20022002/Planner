/**
 * Chargement du détail d'un devoir fichier (COU-02, lot b).
 * 404 : le devoir est introuvable (état « aucun »). Une autre erreur propose une nouvelle tentative.
 */
import { useCallback, useEffect, useState } from 'react';
import { devoirsFichierAPI } from '../../services/devoirsFichier';

export function useDetailDevoir(id) {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);

  const charger = useCallback(() => {
    setErreur(null);
    setDonnees(null);
    devoirsFichierAPI.detail(id)
      .then((d) => setDonnees(d))
      .catch((e) => setErreur(e?.status || true));
  }, [id]);

  useEffect(() => { charger(); }, [charger]);

  let etat = 'chargement';
  if (erreur === 404) etat = 'aucun';
  else if (erreur) etat = 'echec';
  else if (donnees) etat = 'contenu';

  return { donnees, etat, charger };
}
