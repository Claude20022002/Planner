// Rôle : couleurs de la roue « tirer pour rafraîchir », les mêmes sur tous les écrans (G5-1).

/**
 * À étaler sur un RefreshControl. iOS : la roue est couleur du texte, sur le fond de la page. Android :
 * couleur d'action sur un disque couleur de cellule ; sans ce fond, le disque reste blanc en thème
 * sombre et la roue claire ne s'y voit pas.
 */
export const couleursRoue = (couleurs) => ({
  tintColor: couleurs.lettre,
  colors: [couleurs.accent],
  progressBackgroundColor: couleurs.cellule,
});
