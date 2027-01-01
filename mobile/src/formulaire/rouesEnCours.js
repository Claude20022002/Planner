// Rôle : arrêter les roues qui tournent encore sur le cran affiché, pour qu'un bouton prenne la valeur que l'on voit.

const roues = new Set();

/** `poser` : arrête cette roue si elle tourne. Rend la fonction qui la retire. */
export const inscrireRoue = (poser) => {
  roues.add(poser);
  return () => { roues.delete(poser); };
};

/** À appeler au début d'un « Démarrer » ou d'un « Valider », avant de lire la valeur. */
export const poserRoues = () => roues.forEach((poser) => poser());
