/**
 * Préférences du tableau du jour (EDT-09 P1, pas 5 et 6 ; question 5) : le regroupement, le zoom et l'aide de la
 * première utilisation déjà vue, retenus par personne
 * dans le stockage du navigateur, lus et écrits sous `try` (navigation privée, stockage plein ou refusé : on garde les
 * valeurs du moment). Une valeur inconnue ou hors bornes revient au défaut. Le campus n'est pas retenu : il suit le
 * jour et la personne le choisit à chaque fois.
 */
import { useCallback, useState } from 'react';
import { REGROUPEMENTS, regroupementValide } from './regroupements.js';
import { ZOOM, zoomBorne } from './styleTableau.js';

const PREFIXE = 'planner.studio.tableau';

/** La clé du stockage : une par personne si on la connaît. */
export const cleDesPreferences = (idPersonne) => (idPersonne == null ? PREFIXE : `${PREFIXE}.${idPersonne}`);

const stockageDuNavigateur = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

/** Les préférences lues, chacune ramenée à une valeur permise ; `defauts` sert quand rien n'est retenu. */
export const lirePreferences = (stockage, cle, defauts = {}) => {
  const base = {
    regroupement: regroupementValide(defauts.regroupement),
    zoom: zoomBorne(defauts.zoom ?? ZOOM.defaut),
    aideVue: false,
  };
  let lu = null;
  try {
    lu = JSON.parse(stockage?.getItem(cle) ?? 'null');
  } catch {
    lu = null;
  }
  if (!lu || typeof lu !== 'object') return base;
  return {
    regroupement: REGROUPEMENTS.includes(lu.regroupement) ? lu.regroupement : base.regroupement,
    zoom: typeof lu.zoom === 'number' ? zoomBorne(lu.zoom) : base.zoom,
    aideVue: lu.aideVue === true,
  };
};

/** Écrit les préférences ; un refus du navigateur est sans effet sur l'écran. */
export const ecrirePreferences = (stockage, cle, preferences) => {
  try {
    stockage?.setItem(cle, JSON.stringify({
      regroupement: preferences.regroupement, zoom: preferences.zoom, aideVue: Boolean(preferences.aideVue),
    }));
    return true;
  } catch {
    return false;
  }
};

/**
 * @param {{ idPersonne?: number|string, regroupement?: string, zoom?: number, stockage?: Storage }} options
 *   `regroupement` et `zoom` : les valeurs de départ quand la personne n'a encore rien choisi
 * @returns {{ regroupement: string, zoom: number, aideVue: boolean, changerRegroupement: Function, changerZoom: Function,
 *   marquerAideVue: Function }}
 */
export default function usePreferencesTableau({ idPersonne, regroupement, zoom, stockage } = {}) {
  const cle = cleDesPreferences(idPersonne);
  const [etat, setEtat] = useState(() => ({
    cle, ...lirePreferences(stockage ?? stockageDuNavigateur(), cle, { regroupement, zoom }),
  }));
  // Une autre personne sur le même poste : relire ses préférences à elle
  let courant = etat;
  if (etat.cle !== cle) {
    courant = { cle, ...lirePreferences(stockage ?? stockageDuNavigateur(), cle, { regroupement, zoom }) };
    setEtat(courant);
  }
  const changer = useCallback((champ, valeur) => {
    setEtat((avant) => {
      const apres = { ...avant, [champ]: valeur };
      ecrirePreferences(stockage ?? stockageDuNavigateur(), avant.cle, apres);
      return apres;
    });
  }, [stockage]);
  const changerRegroupement = useCallback((r) => { if (REGROUPEMENTS.includes(r)) changer('regroupement', r); }, [changer]);
  const changerZoom = useCallback((z) => changer('zoom', zoomBorne(z)), [changer]);
  const marquerAideVue = useCallback(() => changer('aideVue', true), [changer]);
  return { ...courant, changerRegroupement, changerZoom, marquerAideVue };
}
