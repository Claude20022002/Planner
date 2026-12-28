// Rôle : état de l'écran « À faire » (COU-16) : la copie d'abord, puis le serveur, et une relecture au retour d'une fiche de devoir.
import { useCallback, useEffect, useRef, useState } from 'react';
import { lireDevoirsEnCache, lireMesDevoirs } from './chargerDevoirs';
import { useRelectureAuRetour } from './useCours';

/** { donnees: { devoirs, misAJour } ou null, actif, etat: { chargement, erreur, horsLigne, rafraichit }, recharger, tirer } */
export function useAFaire() {
  const [lu, setLu] = useState(null);
  const [attente, setAttente] = useState({ chargement: true, rafraichit: false });
  const present = useRef(true);

  const charger = useCallback(() => lireMesDevoirs().then((reponse) => {
    if (!present.current) return;
    setLu(reponse);
    setAttente({ chargement: false, rafraichit: false });
  }), []);

  useEffect(() => {
    present.current = true;
    lireDevoirsEnCache().then((copie) => present.current && copie && setLu((l) => l ?? copie));
    charger();
    return () => {
      present.current = false;
    };
  }, [charger]);
  useRelectureAuRetour(charger);

  return {
    donnees: lu?.devoirs ? lu : null,
    actif: lu?.actif !== false,
    etat: { ...attente, erreur: Boolean(lu?.echec), horsLigne: Boolean(lu?.horsLigne) },
    recharger: () => {
      setAttente({ chargement: true, rafraichit: false });
      charger();
    },
    tirer: () => {
      setAttente({ chargement: false, rafraichit: true });
      charger();
    },
  };
}
