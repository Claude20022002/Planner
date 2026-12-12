/** Calcule le déplacement au clavier dans les rangées centrées. */
export function destinationFleche(touche, index, nombre, colonnes, sens) {
  const direction = sens === 'rtl' ? -1 : 1;
  const pas = { ArrowRight: direction, ArrowLeft: -direction, ArrowDown: colonnes, ArrowUp: -colonnes }[touche];
  if (!pas) return index;

  const debutRangee = index - index % colonnes;
  const tailleRangee = Math.min(colonnes, nombre - debutRangee);
  if (touche === 'ArrowLeft' || touche === 'ArrowRight') {
    const cible = index + pas;
    return cible >= debutRangee && cible < debutRangee + tailleRangee ? cible : index;
  }

  const debutCible = debutRangee + pas;
  if (debutCible < 0 || debutCible >= nombre) return index;

  const tailleCible = Math.min(colonnes, nombre - debutCible);
  const colonneCible = index - debutRangee + (tailleCible - tailleRangee) / 2;
  if (colonneCible < -0.5 || colonneCible > tailleCible - 0.5) return index;
  return debutCible + Math.min(Math.round(colonneCible), tailleCible - 1);
}
