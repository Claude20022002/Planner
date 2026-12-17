/**
 * Chargement commun des écrans Études : une requête, le cache hors ligne (sous `cle`), l'état
 * (chargement, erreur, hors ligne) et « Réessayer ». `recharger` change le compteur d'essai : le
 * chargement repart de l'effet, et l'état initial est remis dans `recharger`, pas dans l'effet.
 * `charger` et `versCache` doivent être stables (fonctions de module).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ErreurApi } from '../api/client';
import { ecrireCache, lireCache } from '../cache';

const ETAT_DEPART = { chargement: true, erreur: false, horsLigne: false, rafraichit: false };
const ETAT_OK = { chargement: false, erreur: false, horsLigne: false, rafraichit: false };

export function useEcranEtudes({ cle, charger, versCache }) {
  const [donnees, setDonnees] = useState(null);
  const [etat, setEtat] = useState(ETAT_DEPART);
  const [essai, setEssai] = useState(0);
  const affiche = useRef(null);

  useEffect(() => {
    let actif = true;
    const lancer = async () => {
      try {
        const lot = await charger();
        if (!actif) return;
        affiche.current = lot;
        setDonnees(lot);
        setEtat(ETAT_OK);
        ecrireCache(cle, versCache(lot));
      } catch (erreur) {
        if (!actif) return;
        const reseau = erreur instanceof ErreurApi && erreur.code === 'RESEAU';
        let visible = affiche.current;
        if (!visible && reseau) {
          const stocke = await lireCache(cle);
          if (!actif) return;
          if (stocke?.donnees) {
            visible = { ...stocke.donnees, misAJour: stocke.le };
            affiche.current = visible;
            setDonnees(visible);
          }
        }
        setEtat({ chargement: false, erreur: !visible, horsLigne: Boolean(visible) && reseau, rafraichit: false });
      }
    };
    lancer();
    return () => {
      actif = false;
    };
  }, [cle, charger, versCache, essai]);

  /** Premier chargement ou « Réessayer » : `silencieux` pour le tirer-pour-rafraîchir (sans squelette) */
  const recharger = useCallback(({ silencieux = false } = {}) => {
    setEtat((e) => (silencieux ? { ...e, rafraichit: true } : ETAT_DEPART));
    setEssai((n) => n + 1);
  }, []);

  return { donnees, etat, recharger };
}
