// Rôle : durées et courbe de la charte (RI-22), en nombres pour Reanimated. Aucune durée n'est écrite ailleurs, sauf l'ouverture animée (exception du chef, 9 déc.) ; le reflet des squelettes en est une autre (27 déc.).
import { mouvement } from '../../../shared/charte/index.js';

/** Appui, rebond, apparition d'un élément */
export const DUREE_RAPIDE_MS = parseFloat(mouvement['duree-rapide']);
/** Transition ordinaire : fond d'une feuille, retour à sa place */
export const DUREE_MS = parseFloat(mouvement.duree);
/** Ouverture d'un panneau */
export const DUREE_LENTE_MS = parseFloat(mouvement['duree-lente']);
/** Points de la courbe, à donner à `Easing.bezier` */
export const COURBE = mouvement['courbe-tableau'];
/** Un passage du reflet sur un squelette : hors de la charte, demandé par le chef le 27 déc. pour qu'une attente se lise */
export const DUREE_REFLET_MS = 1400;
