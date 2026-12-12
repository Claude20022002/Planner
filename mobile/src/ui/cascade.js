// Rôle : règles de la cascade d'apparition des listes et des cartes (avenant 2, § 10) : 40 ms entre deux éléments, au premier affichage d'un écran seulement.
import { DUREE_RAPIDE_MS } from './mouvement';

/** Décalage entre deux éléments, durée de chacun, rang à partir duquel ils arrivent tous ensemble */
export const PAS_CASCADE_MS = 40;
export const DUREE_APPARITION_MS = DUREE_RAPIDE_MS;
export const RANG_MAX = 4;
/** Départ de l'élément : 12 px plus bas, en fondu */
export const DECALAGE_PX = 12;

/** Attente avant l'élément de ce rang (les rangs au-delà de RANG_MAX arrivent avec le dernier) */
export const delaiCascade = (rang) => Math.min(Math.max(rang, 0), RANG_MAX) * PAS_CASCADE_MS;

/** Du premier élément à la fin du dernier : reste sous la durée lente de la charte (320 ms) */
export const dureeTotaleCascade = () => delaiCascade(RANG_MAX) + DUREE_APPARITION_MS;

// Écrans dont la cascade a déjà été jouée depuis le lancement : revenir sur un onglet ne la rejoue pas
const joues = new Set();
export const dejaJoue = (cle) => joues.has(cle);
export const marquerJoue = (cle) => joues.add(cle);
/** Pour les tests */
export const oublierCascades = () => joues.clear();
