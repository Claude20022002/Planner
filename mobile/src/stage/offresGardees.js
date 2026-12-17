/**
 * Offres gardées sur ce téléphone seulement. Les identifiants sont dans le
 * même stockage que le cache : la déconnexion les efface avec lui. Rien n'est
 * envoyé au serveur. Une offre qui n'est plus publiée est simplement absente.
 */
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PREFIXE } from '../cache';

export const CLE_GARDEES = `${PREFIXE}offres.gardees`;

const identifiants = (brut) => {
  if (!Array.isArray(brut)) return [];
  return [...new Set(brut.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0))];
};

/** Identifiants gardés, relus dans le stockage du téléphone. */
export const lireGardees = async () => {
  try {
    return identifiants(JSON.parse((await AsyncStorage.getItem(CLE_GARDEES)) || '[]'));
  } catch {
    return [];
  }
};

/** Pose ou retire un identifiant, puis renvoie la liste relue. */
export const definirGardee = async (id, garde) => {
  const n = Number(id);
  const liste = await lireGardees();
  if (!Number.isInteger(n) || n <= 0) return liste;
  const suite = garde ? [...new Set([...liste, n])] : liste.filter((x) => x !== n);
  try {
    await AsyncStorage.setItem(CLE_GARDEES, JSON.stringify(suite));
  } catch {
    return liste;
  }
  return suite;
};

/**
 * Si `seulement` est vrai, ne garde que les offres dont l'identifiant est
 * dans `ids`. Une offre gardée absente de la liste publiée ne compte pas
 * et ne fait pas échouer l'appel.
 */
export const filtrerGardees = (offres, ids, seulement) => {
  const liste = Array.isArray(offres) ? offres : [];
  if (!seulement) return liste;
  const ensemble = new Set((Array.isArray(ids) ? ids : []).map((id) => String(id)));
  return liste.filter((offre) => ensemble.has(String(offre?.id)));
};

/** Liste gardée, et bascule d'une offre. La lecture repart du stockage. */
export function useOffresGardees() {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    let actif = true;
    lireGardees().then((liste) => {
      if (actif) setIds(liste);
    });
    return () => {
      actif = false;
    };
  }, []);
  const basculer = useCallback(async (id) => {
    const deja = (await lireGardees()).map(String).includes(String(id));
    setIds(await definirGardee(id, !deja));
  }, []);
  const estGardee = useCallback((id) => ids.map(String).includes(String(id)), [ids]);
  return { ids, basculer, estGardee };
}
