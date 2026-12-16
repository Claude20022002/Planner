// Rôle : choisir le dégradé d'une couverture à partir du titre et de la couleur de l'école.
import { couleurs } from '../../../shared/charte/index.js';
import { contraste, melanger } from '../../../shared/couleurs.js';

const NOMBRE_TONS = 7;

export function couleursCouverture(titre, principale = couleurs['bleu-nuit']) {
  let empreinte = 2166136261;
  for (const caractere of titre) {
    empreinte = Math.imul(empreinte ^ caractere.codePointAt(0), 16777619);
  }
  const nuance = ((empreinte >>> 0) % NOMBRE_TONS) / (NOMBRE_TONS - 1);
  const gris = melanger(couleurs['gris-texte'], couleurs['trait-fort'], nuance);
  let haut = melanger(principale, gris, 0.38 + 0.24 * nuance);
  // Garder une marge sur 4,5:1 malgré l'arrondi du calcul de contraste.
  while (contraste(couleurs.blanc, haut) < 4.6) {
    haut = melanger(haut, couleurs.encre, 0.1);
  }
  return { haut, bas: melanger(haut, couleurs.encre, 0.15) };
}
