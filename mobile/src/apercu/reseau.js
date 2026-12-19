// Rôle : téléchargement d'office ou à l'appui, selon le réseau et le réglage du Compte (avenant 6, lot 13i ; chef, 13 déc.).
import { useEffect, useState } from 'react';
import * as Network from 'expo-network';
import { toujoursTelecharger } from '../ui/reglagePieces';

/** Les réseaux sans coût pour l'étudiant ; tout autre réseau, ou un réseau inconnu, compte comme des données mobiles. */
const SANS_COUT = new Set(['WIFI', 'ETHERNET']);

/**
 * `'auto'` : l'affiche se télécharge à l'ouverture de l'écran ; `'appui'` : rien ne part sans un appui.
 * Hors réseau, rien ne part tout seul, même réglage allumé : le téléchargement échouerait.
 */
export const modeTelechargement = (etatReseau, toujours) => {
  // `isConnected` vaut aussi false pour un réseau `UNKNOWN` : seul `NONE` dit « hors réseau »
  if (etatReseau?.type === 'NONE') return 'appui';
  if (toujours) return 'auto';
  return SANS_COUT.has(String(etatReseau?.type ?? '').toUpperCase()) ? 'auto' : 'appui';
};

/** Lu une fois, à l'ouverture de l'écran (question 3) ; une lecture en échec compte comme un réseau inconnu. */
export const lireModeTelechargement = async () => {
  let etat = null;
  try {
    etat = await Network.getNetworkStateAsync();
  } catch {
    etat = null;
  }
  return modeTelechargement(etat, toujoursTelecharger());
};

/** Le mode de l'écran, lu une fois à son ouverture ; null tant que le réseau n'est pas lu. */
export const useModeTelechargement = () => {
  const [mode, setMode] = useState(null);
  useEffect(() => {
    let actif = true;
    lireModeTelechargement().then((m) => actif && setMode(m));
    return () => {
      actif = false;
    };
  }, []);
  return mode;
};
