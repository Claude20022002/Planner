import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ErreurApi } from '../api/client';
import { ecrireCache, lireCache } from '../cache';

/**
 * Lecture d'un onglet de la version A (Mes cours, Moi) : la copie gardée sur le téléphone d'abord
 * (cache.js, effacée à la déconnexion), puis le réseau, relu à chaque retour sur l'onglet. Sans
 * réseau, la copie reste affichée avec son heure. `lireReseau` rend les données à garder ;
 * `relire` refait ce que la copie a perdu en texte (les Date). Rend
 * { donnees, etat: { erreur, horsLigne, le, rafraichit }, recharger, rafraichir } ; donnees est
 * null tant que rien n'est lu. Rien du socle n'est modifié : seulement ses lectures.
 */

const sansChangement = (donnees) => donnees;

const lire = async (cle, lireReseau, relire) => {
  try {
    const lu = await lireReseau();
    const le = new Date();
    ecrireCache(cle, lu, le);
    return { donnees: lu, le: le.toISOString(), horsLigne: false };
  } catch (erreur) {
    const copie = await lireCache(cle);
    const horsLigne = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
    return { donnees: copie ? relire(copie.donnees) : null, le: copie?.le ?? null, horsLigne: Boolean(copie) && horsLigne };
  }
};

export default function useLecture(cle, lireReseau, relire = sansChangement) {
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState({ erreur: false, horsLigne: false, le: null, rafraichit: false });
  const monte = useRef(true);
  // La première lecture n'est pas silencieuse : son échec sans copie doit montrer l'état d'échec
  const premiere = useRef(true);
  // Les fonctions reçues changent à chaque rendu : on garde la dernière sans relancer la lecture
  const fonctions = useRef({ lireReseau, relire });
  useEffect(() => {
    fonctions.current = { lireReseau, relire };
  });

  const charger = useCallback(
    ({ silencieux = false } = {}) =>
      lire(cle, fonctions.current.lireReseau, fonctions.current.relire).then((lu) => {
        if (!monte.current) return;
        if (lu.donnees) setDonnees(lu.donnees);
        // Une relecture silencieuse qui échoue sans copie ne remplace pas ce qui est affiché
        setEtat((avant) => ({ erreur: !lu.donnees && (!silencieux || avant.erreur), horsLigne: lu.horsLigne, le: lu.le ?? avant.le, rafraichit: false }));
      }),
    [cle]
  );

  useEffect(() => {
    monte.current = true;
    // La copie s'affiche tout de suite, la mise à jour arrive au retour sur l'onglet (useFocusEffect)
    lireCache(cle).then((copie) => {
      if (monte.current && copie) setDonnees((avant) => avant ?? fonctions.current.relire(copie.donnees));
    });
    return () => {
      monte.current = false;
    };
  }, [cle]);

  useFocusEffect(
    useCallback(() => {
      charger({ silencieux: !premiere.current });
      premiere.current = false;
    }, [charger])
  );

  const rafraichir = () => {
    setEtat((e) => ({ ...e, rafraichit: true }));
    charger();
  };

  return { donnees, etat, recharger: charger, rafraichir };
}
