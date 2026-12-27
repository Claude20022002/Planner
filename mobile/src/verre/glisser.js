// Rôle : règles du glissé d'une feuille (audit MOB-15, G1-3 ; essai du 27 déc.) : quand elle suit le doigt, quand le lâcher la ferme, en combien de temps elle descend. Sans écran, donc testé seul ; lu par le fil d'animation (« worklet »).
import { COURBE, DUREE_LENTE_MS, DUREE_MS } from '../ui/mouvement';

/** Distance au-delà de laquelle lâcher ferme ; en deçà, un geste vif (points par milliseconde) ferme aussi */
export const DISTANCE_FERMETURE = 96;
export const VITESSE_FERMETURE = 0.5;
/** Le doigt bouge d'autant avant que la feuille le suive : en deçà, c'est un toucher */
export const DEPART = 8;
/** Au-delà de cet écart de côté, le geste appartient à une rangée qui défile de côté */
export const ECART_COTE = 16;
/** Points : descendue à si peu près, la feuille est déjà hors de vue */
const RESTE_NEGLIGEABLE = 4;
/** Vitesse de la courbe de la charte à son départ, pour un chemin et une durée de 1 */
const PENTE = COURBE[1] / COURBE[0];

/** Au lâcher : `dy`, ce que la feuille a descendu ; `vy`, la vitesse du doigt. Un doigt revenu vers le haut garde la feuille ouverte. */
export const doitFermer = ({ dy, vy }) => {
  'worklet';
  return vy >= 0 && (dy > DISTANCE_FERMETURE || (dy > DEPART && vy > VITESSE_FERMETURE));
};

/**
 * Où se pose la feuille quand le doigt a parcouru `doigt` points. `depart` : le point d'où elle le suit ; il avance avec
 * le doigt tant que le contenu est descendu (`defile`) ou que le doigt remonte, pour qu'elle parte toujours de zéro, sans saut.
 */
export const suivreDoigt = ({ doigt, depart, defile }) => {
  'worklet';
  if (defile > 0 || doigt < depart) return { y: 0, depart: doigt };
  return { y: doigt - depart, depart };
};

/** Durée de la descente (ms) : la feuille part à la vitesse du doigt (points par milliseconde), dans les durées de la charte. */
export const dureeDescente = (reste, vitesse = 0) => {
  'worklet';
  if (reste < RESTE_NEGLIGEABLE) return 0;
  if (vitesse <= 0) return DUREE_LENTE_MS;
  return Math.min(DUREE_LENTE_MS, Math.max(DUREE_MS, (PENTE * reste) / vitesse));
};
