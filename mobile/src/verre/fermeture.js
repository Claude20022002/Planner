// Rôle : fermeture d'une feuille, tout de suite ou après sa descente ; jamais deux fois, et avec la dernière fonction reçue du parent. Sans écran.

const SURSIS_MS = 100;

/**
 * `suivre(fermer, revenir)` : les fonctions du dernier rendu ; `clore()` ferme et oublie l'attente en cours ;
 * `apres(ms)` ferme quand la feuille a fini de descendre ; `annuler()` : rouverte ou retirée entre-temps.
 * Si le parent ne la retire pas malgré tout, `revenir` la remonte : descendue, elle bloquerait l'écran sans se voir.
 */
export const creerFermeture = () => {
  let fermer = () => {};
  let revenir = () => {};
  let minuteur = null;
  const annuler = () => {
    clearTimeout(minuteur);
    minuteur = null;
  };
  const clore = () => {
    annuler();
    minuteur = setTimeout(() => revenir(), SURSIS_MS);
    fermer();
  };
  return {
    suivre: (derniere, retour = () => {}) => {
      fermer = derniere;
      revenir = retour;
    },
    annuler,
    clore,
    apres: (ms) => {
      annuler();
      minuteur = setTimeout(clore, ms);
    },
  };
};
