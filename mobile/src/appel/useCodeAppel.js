// Rôle : le code de l'appel, renouvelé par le serveur toutes les 30 secondes (COU-22, avenant 1, lot 1) ; il ne s'écrit nulle part et se retire dès qu'il ne peut plus être renouvelé, ou que l'application quitte le premier plan.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { chargerCodeAppel } from '../api/donnees';

/** Le code suivant se demande juste après la fin du précédent, comme la page de projection du site. */
const APRES_LA_FIN_MS = 200;
const REESSAI_MS = 5000;

/** @returns {{ url: string | null, echec: boolean }} `echec` : le dernier code n'a pas pu se lire. */
export default function useCodeAppel(id) {
  const [code, setCode] = useState({ url: null, echec: false });

  useEffect(() => {
    let vivant = true;
    let devant = AppState.currentState !== 'background';
    // Une lecture partie avant un passage en arrière-plan rendrait un code déjà vieux : son tour est passé
    let tour = 0;
    let minuterie = null;

    const lire = async () => {
      tour += 1;
      const mien = tour;
      let delai = REESSAI_MS;
      try {
        const recu = await chargerCodeAppel(id);
        if (!vivant || mien !== tour) return;
        setCode({ url: recu.url, echec: false });
        delai = Math.max(500, recu.expire_dans_ms + APRES_LA_FIN_MS);
      } catch {
        if (vivant && mien === tour) setCode({ url: null, echec: true });
      } finally {
        if (vivant && devant && mien === tour) minuterie = setTimeout(lire, delai);
      }
    };

    lire();
    const abonnement = AppState.addEventListener('change', (etat) => {
      devant = etat === 'active';
      clearTimeout(minuterie);
      tour += 1;
      // Rouvert plus tard, l'écran montrerait un code périmé en attendant la réponse
      setCode({ url: null, echec: false });
      if (devant) lire();
    });
    return () => {
      vivant = false;
      clearTimeout(minuterie);
      abonnement.remove();
    };
  }, [id]);

  return code;
}
