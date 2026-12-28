/**
 * Règles de dépôt d'une copie (COU-17) : les choix proposés à l'enseignant. Une seule liste pour le serveur,
 * le site et le téléphone. Une règle resserre ce que Planner accepte, elle ne l'élargit jamais.
 */

/** Familles de fichiers, dans l'ordre des cases de l'écran, avec leurs types MIME. */
export const FAMILLES_DEPOT = Object.freeze({
    pdf: ['application/pdf'],
    word: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    powerpoint: ['application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
    image: ['image/png', 'image/jpeg', 'image/webp'],
});

/** Poids proposés, en Mo. Le plus grand est la limite de Planner : le choisir, c'est ne pas poser de règle. */
export const POIDS_DEPOT_MO = Object.freeze([5, 10, 20]);

/** Points à vérifier par l'étudiant avant l'envoi : cinq textes courts au plus. */
export const POINTS_MAX = 5;
export const POINT_LONGUEUR_MAX = 120;

/** Famille d'un type MIME, ou null. */
export const familleDe = (typeMime) => Object.keys(FAMILLES_DEPOT).find((f) => FAMILLES_DEPOT[f].includes(typeMime)) ?? null;
