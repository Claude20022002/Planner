// Rôle : tracés du logo Planner « à l'horloge », repris du SVG officiel de la charte (shared/charte/logos-officiels/planner-variante-1-horloge.svg).
import { couleurs as c } from '../../../shared/charte/index.js';

/**
 * Le logo se dessine en couches, pour que l'ouverture puisse animer les pages et les aiguilles
 * séparément. Coordonnées du SVG officiel ; les couleurs sont les jetons de la charte.
 */

export const CADRE = { x: 82, y: 25, largeur: 1276, hauteur: 1007 };
// Dos du livre (axe des pages) et axe des aiguilles, dans le repère du SVG
export const DOS = { x: 720 };
export const AXE = { x: 720, y: 325 };

const PAGE_EXTERIEURE = 'M102 482 L177 514 L177 837 Q480 890 720 1012 Q450 915 102 909 Z';
const PAGE_INTERIEURE = 'M252 452 L326 484 L326 720 Q540 820 720 968 Q500 840 252 778 Z';

/** Quatre pages, de l'extérieur du livre vers le centre ; `miroir` : la page de droite */
export const PAGES = [
  { d: PAGE_EXTERIEURE, miroir: false },
  { d: PAGE_EXTERIEURE, miroir: true },
  { d: PAGE_INTERIEURE, miroir: false },
  { d: PAGE_INTERIEURE, miroir: true },
];
export const COULEUR_PAGES = c['bleu-clair'];

/** Corps du livre et cadran, du dessous vers le dessus */
export const CORPS = [
  { d: 'M402 454 L402 673 Q570 760 720 872 Q870 760 1038 673 L1038 454 L720 607 Z', couleur: c.bleu },
  { d: 'M402 454 L720 607 L1038 454 L1038 500 L720 653 L402 500 Z', couleur: c['bleu-nuit'] },
  { d: 'M720 45 L1308 325 L720 607 L132 325 Z', couleur: c.bleu },
];

/** Les douze graduations du cadran (blanc à moitié transparent) */
export const GRADUATIONS = [
  'M720.0 164.1 L720.0 140.0', 'M870.1 185.6 L892.5 164.8', 'M979.9 244.5 L1018.8 232.5', 'M1020.1 325.0 L1065.0 325.0',
  'M979.9 405.5 L1018.8 417.5', 'M870.1 464.4 L892.5 485.2', 'M720.0 485.9 L720.0 510.0', 'M569.9 464.4 L547.5 485.2',
  'M460.1 405.5 L421.2 417.5', 'M419.9 325.0 L375.0 325.0', 'M460.1 244.5 L421.2 232.5', 'M569.9 185.6 L547.5 164.8',
].join(' ');

export const AIGUILLES = { heures: 'M720 325 L720 192', minutes: 'M720 325 L910 325' };
export const COULEUR_AIGUILLES = c.blanc;

/** Dimensions d'un logo de largeur donnée, et position (en pixels) du dos du livre et de l'axe */
export const dimensions = (largeur) => {
  const echelle = largeur / CADRE.largeur;
  return {
    largeur,
    hauteur: CADRE.hauteur * echelle,
    dos: (DOS.x - CADRE.x) * echelle,
    axeX: (AXE.x - CADRE.x) * echelle,
    axeY: (AXE.y - CADRE.y) * echelle,
  };
};

/** Attribut viewBox du SVG officiel */
export const VIEWBOX = `${CADRE.x} ${CADRE.y} ${CADRE.largeur} ${CADRE.hauteur}`;
