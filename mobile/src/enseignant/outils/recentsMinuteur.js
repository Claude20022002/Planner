// Rôle : les dernières durées du minuteur (MOB-30, avenant 2), gardées sur ce téléphone dans le cache du compte : la déconnexion les efface.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ecrireCache, lireCache } from '../../cache';
import { lireOutils } from './memoire';
import { DUREE_MAX_S, DUREE_MIN_S, NOM_MAX } from './minuteur';

export const CLE_RECENTS = 'minuteur-recents';
export const RECENTS_MAX = 5;
/** Avant le premier usage ; « Effacer » laisse la liste vide */
export const DUREES_DE_DEPART = [5, 10, 15].map((n) => ({ s: n * 60, nom: '' }));

const lisible = (r) => Number.isInteger(r?.s) && r.s >= DUREE_MIN_S && r.s <= DUREE_MAX_S && typeof r.nom === 'string' && r.nom.length <= NOM_MAX;

export const lireRecents = async () => {
  const donnees = (await lireCache(CLE_RECENTS))?.donnees;
  return Array.isArray(donnees) ? donnees.filter(lisible).slice(0, RECENTS_MAX) : DUREES_DE_DEPART;
};

/** La plus récente en tête ; la même durée avec le même nom n'y est qu'une fois */
export const ajouterRecent = (liste, { s, nom }) => [{ s, nom }, ...liste.filter((r) => r.s !== s || r.nom !== nom)].slice(0, RECENTS_MAX);

/** `recents` : null tant que la copie n'est pas lue */
export function useRecentsMinuteur() {
  const [recents, setRecents] = useState(null);
  const lus = useRef(null);
  const poser = useCallback((liste) => {
    lus.current = liste;
    setRecents(liste);
  }, []);

  useEffect(() => {
    let vivant = true;
    lireRecents().then((liste) => { if (vivant && !lus.current) poser(liste); });
    return () => { vivant = false; };
  }, [poser]);

  const ecrire = useCallback((liste) => {
    poser(liste);
    return ecrireCache(CLE_RECENTS, liste);
  }, [poser]);
  const retenir = useCallback(async (recent) => {
    const { session } = lireOutils();
    const liste = lus.current ?? await lireRecents();
    // Déconnexion pendant la lecture : cette durée et son nom ne vont pas au compte suivant
    if (lireOutils().session === session) await ecrire(ajouterRecent(lus.current ?? liste, recent));
  }, [ecrire]);
  const effacer = useCallback(() => ecrire([]), [ecrire]);
  return { recents, retenir, effacer };
}
