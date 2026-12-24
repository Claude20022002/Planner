// Rôle : libellé de la taille des pièces jointes d’une annonce.

/** Convertit le nombre d’octets en taille lisible. */
export const tailleFichier = (octets) => (octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / 1024 / 1024).toFixed(1)} Mo`);
