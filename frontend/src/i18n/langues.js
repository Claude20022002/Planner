/**
 * Langues écrites dans le site (RI-28) : le sélecteur n'en propose que `fr` et `en` (LANGUAGES,
 * index.js), mais l'arabe est écrit — ses dictionnaires existent, écran par écran (avisStage.ar.js).
 * Une langue écrite peut être forcée par la préférence `hp.lang` sans entrer dans le sélecteur, le
 * temps que l'interface entière soit traduite : c'est ainsi que la relecture RTL (RI-41, RI-42,
 * contrôle n° 13 de la grille) se fait sur les écrans réels.
 */
export const LANGUES_ECRITES = ['fr', 'en', 'ar'];

/** Sens d'écriture d'une langue : l'arabe passe la page en droite à gauche. */
export const directionDe = (langue) => (langue === 'ar' ? 'rtl' : 'ltr');
