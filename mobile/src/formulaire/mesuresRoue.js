// Rôle : mesures communes aux roues et à leur bande, pour que le cran choisi tombe toujours dans la bande.
import { useWindowDimensions } from 'react-native';

/** Crans visibles de chaque côté du cran choisi */
export const VOISINS = 2;
/** Au-delà, les trois colonnes du minuteur (176 points à l'échelle 1) débordent des 272 que laisse un écran de 320 points : le reste de l'écran, lui, grandit sans limite */
export const ECHELLE_MAX = 1.5;
/** Deux chiffres, et l'espace avant l'unité, à l'échelle 1 */
export const LARGEUR_NOMBRE = 32;
export const ESPACE_UNITE = 6;

export const useMesuresRoue = () => {
  const { fontScale, width } = useWindowDimensions();
  const echelle = Math.min(ECHELLE_MAX, fontScale || 1);
  return { echelle, hauteur: Math.max(48, Math.ceil(32 * echelle)), largeurEcran: width };
};
