// Rôle : taille du nom de la salle dans la vedette (lot 12, chef, 13 déc.) : text-5xl suivi jusqu'à 130 % du réglage du téléphone, réduit pour que le mot le plus long tienne dans la carte, jamais sous 28 px.
import { TAILLES_TEXTE } from '../../echelle';
import { largeurLibelle } from '../navigation/barre';

/** Agrandissement suivi au plus (le maxFontSizeMultiplier d'avant le lot 12) */
export const AGRANDISSEMENT_SALLE = 1.3;
/** Plancher : en dessous, la salle ne se lirait plus d'un coup d'œil (chef, 13 déc.) */
export const TAILLE_SALLE_MIN = 28;
// Les chasses de barre.js sont celles d'Inter demi-gras ; la salle est en gras, un peu plus large
const GRAS = 1.04;
const { px: TAILLE_5XL, interligne: INTERLIGNE_5XL } = TAILLES_TEXTE['5xl'];

/** Taille de la salle en px, pour une carte de cette largeur (0 tant qu'elle n'est pas mesurée) et ce réglage du téléphone */
export const tailleSalle = (salle, largeur, agrandissement = 1) => {
  const voulue = TAILLE_5XL * Math.min(agrandissement || 1, AGRANDISSEMENT_SALLE);
  if (!largeur) return voulue;
  // Android coupe dans le mot un mot plus large que la ligne : c'est le mot le plus long qui fixe la taille
  const parPx = Math.max(...String(salle).split(/\s+/).filter(Boolean).map((mot) => largeurLibelle(mot, 1) * GRAS));
  return Math.max(TAILLE_SALLE_MIN, Math.min(voulue, Math.floor(largeur / parPx)));
};

/** Interligne de la salle : le rapport de text-5xl (42 px pour 40) */
export const interligneSalle = (taille) => Math.round((taille * INTERLIGNE_5XL) / TAILLE_5XL);
