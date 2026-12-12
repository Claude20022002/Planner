import { contraste } from '../../../shared/couleurs.js';
import { lineColor } from '../../../shared/tokens.js';
import { depuisTsl, fondMoment, versTsl } from './teinte';

/**
 * Couleur d'un cours (A21 du plan mob-version-a.md ; réponse de Whissy du 12 déc. : une couleur par
 * cours, pas par filière). Tirée du code du cours parmi les six couleurs de ligne de la charte
 * (`lineColor` : stable, jamais orange, rouge ni vert, réservés aux statuts, RI-03). Elle tient
 * 3:1 sur la surface des cartes : en sombre, elle est éclaircie jusqu'à ce seuil. Toujours montrée
 * avec le nom du cours (RI-20). Règles pures.
 */

const SEUIL = 3;

export const couleurCours = (code, { couleurs }) => {
  const base = lineColor(code);
  if (contraste(base, couleurs.cellule) >= SEUIL) return base;
  const [teinte, saturation, clarte] = versTsl(base);
  for (let l = clarte + 0.04; l <= 0.96; l += 0.04) {
    const essai = depuisTsl([teinte, saturation, l]);
    if (contraste(essai, couleurs.cellule) >= SEUIL) return essai;
  }
  return base;
};

/** Fond teinté de la couleur du cours, sous des lettres au contraste du texte (carré d'initiales) */
export const fondCours = (code, theme) => fondMoment(couleurCours(code, theme), theme.couleurs, theme.sombre);
