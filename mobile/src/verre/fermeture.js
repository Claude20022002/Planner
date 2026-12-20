// Rôle : fermeture d'une feuille, tout de suite ou après sa descente ; jamais deux fois, et avec la dernière fonction reçue du parent. Sans écran.

/**
 * `suivre(fermer)` : la fonction du dernier rendu ; `clore()` ferme et oublie l'attente en cours ;
 * `apres(ms)` ferme quand la feuille a fini de descendre ; `annuler()` : rouverte ou retirée entre-temps.
 */
export const creerFermeture = () => {
  let fermer = () => {};
  let minuteur = null;
  const annuler = () => {
    clearTimeout(minuteur);
    minuteur = null;
  };
  const clore = () => {
    annuler();
    fermer();
  };
  return {
    suivre: (derniere) => { fermer = derniere; },
    annuler,
    clore,
    apres: (ms) => {
      annuler();
      minuteur = setTimeout(clore, ms);
    },
  };
};
