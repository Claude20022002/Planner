/** État local des préparations du compte actif et disponibilité du pilote web. */
import { useEffect, useState } from 'react';
import { appelsDuCompte, disponibiliteAppelHorsLigne, EVENEMENT_APPELS, stockageCompatible } from '../../services/appelHorsLigne';
import { stockageAppelsUtilise } from '../../services/appelHorsLigneStockage';

export const useAppelsLocaux = (compte) => {
  const [lignes, setLignes] = useState(null);
  const [disponible, setDisponible] = useState(false);
  const [connecte, setConnecte] = useState(() => navigator.onLine);

  useEffect(() => {
    let actif = true;
    let version = 0;
    const actualiser = async () => {
      const demande = ++version;
      try {
        const resultat = compte && stockageAppelsUtilise() ? await appelsDuCompte(compte) : [];
        if (actif && demande === version) setLignes(resultat);
      } catch {
        if (actif && demande === version) setLignes([]);
      }
    };
    const connexion = () => {
      setConnecte(navigator.onLine);
      if (compte && navigator.onLine && stockageCompatible()) {
        disponibiliteAppelHorsLigne().then((r) => { if (actif) setDisponible(r.disponible); }).catch(() => {});
      }
      actualiser();
    };
    connexion();
    window.addEventListener(EVENEMENT_APPELS, actualiser);
    window.addEventListener('online', connexion);
    window.addEventListener('offline', connexion);
    return () => {
      actif = false;
      window.removeEventListener(EVENEMENT_APPELS, actualiser);
      window.removeEventListener('online', connexion);
      window.removeEventListener('offline', connexion);
    };
  }, [compte]);

  return { lignes, disponible, connecte };
};
