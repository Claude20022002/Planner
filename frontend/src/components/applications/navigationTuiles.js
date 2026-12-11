/** Calcule le déplacement d’une tuile, sans changer de rangée par les flèches horizontales. */
export function destinationFleche(touche, index, nombre, colonnes, sens) {
  const direction = sens === 'rtl' ? -1 : 1;
  const pas = { ArrowRight: direction, ArrowLeft: -direction, ArrowDown: colonnes, ArrowUp: -colonnes }[touche];
  if (!pas) return index;

  const cible = index + pas;
  const horizontale = touche === 'ArrowLeft' || touche === 'ArrowRight';
  if (cible < 0 || cible >= nombre) return index;
  if (horizontale && Math.floor(cible / colonnes) !== Math.floor(index / colonnes)) return index;
  return cible;
}
