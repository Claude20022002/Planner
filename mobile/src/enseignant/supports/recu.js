// Rôle : choisir le texte du reçu après confirmation du dépôt d'un lien.

/** Clé du reçu : publié ou gardé en brouillon. */
export const cleRecu = (publier) => (publier === false ? 'app.classes.brouillonEnregistre' : 'app.classes.supportPublie');
