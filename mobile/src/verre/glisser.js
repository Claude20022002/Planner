// Rôle : quand un glissé vers le bas ferme la feuille (audit MOB-15, G1-3). Sans écran, donc testé seul.

/** Distance au-delà de laquelle lâcher ferme ; en deçà, un geste vif (points par milliseconde) ferme aussi */
export const DISTANCE_FERMETURE = 96;
export const VITESSE_FERMETURE = 0.5;
const DEPART = 8;

/** Le doigt descend, et descend plus qu'il ne va de côté : la feuille le suit */
export const commence = ({ dx, dy }) => dy > DEPART && dy > Math.abs(dx);

/** Étirement d'une liste iPhone au-delà du haut : elle ne suit le doigt qu'à moitié, d'où une distance plus courte */
export const ETIREMENT_FERMETURE = 40;

/** Au lâcher d'une liste : étirée assez loin, ou un peu et d'un geste vif vers le bas */
export const tireAssez = ({ contentOffset, velocity }) => {
  const etire = -(contentOffset?.y ?? 0);
  return etire > ETIREMENT_FERMETURE || (etire > DEPART && Math.abs(velocity?.y ?? 0) > VITESSE_FERMETURE);
};

/** Au lâcher. Un doigt revenu vers le haut garde la feuille ouverte. */
export const doitFermer = ({ dy, vy }) => vy >= 0 && (dy > DISTANCE_FERMETURE || (dy > DEPART && vy > VITESSE_FERMETURE));

/** Le contenu peut-il être pris par les gestes de la feuille ? Il le dit lui-même (Defilement.jsx) ; vrai tant qu'il ne dit rien. */
export const creerPrise = () => {
  let oui = true;
  return { libre: () => oui, noter: (valeur) => { oui = valeur; } };
};
