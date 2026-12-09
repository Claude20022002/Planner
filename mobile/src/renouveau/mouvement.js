// Rôle : mouvement du renouveau : trois effets seulement (appui, arrivée en cascade, changement de période)
// et le registre des cascades déjà jouées, pour qu'un écran ne rejoue pas son arrivée à chaque visite.
import { MOUVEMENT } from './jetons';

const jouees = new Set();

export const dejaJoue = (cle) => jouees.has(cle);
export const marquerJoue = (cle) => { jouees.add(cle); };

/** Remet le registre à zéro (tests, changement d'école) */
export const oublierCascades = () => { jouees.clear(); };

/** Décalage d'un élément de rang donné ; la cascade s'arrête au huitième élément pour ne pas faire attendre */
export const delaiCascade = (rang) => Math.min(Math.max(rang, 0), MOUVEMENT.cascadeMax) * MOUVEMENT.cascade;

/** Durée totale d'une cascade de `rangs` éléments, en millisecondes */
export const dureeTotaleCascade = (rangs = MOUVEMENT.cascadeMax) => MOUVEMENT.normale + delaiCascade(rangs);
