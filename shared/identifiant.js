// Rôle : la règle unique de l'identifiant de connexion (ou de l'adresse qui en tient lieu), lue par le serveur et l'application.

/** Longueur des colonnes `identifiant` et `email`. */
export const IDENTIFIANT_MAX = 255;

/** Texte reçu, avant nettoyage : au-delà, il n'est ni nettoyé ni cherché. */
export const SAISIE_MAX = 1000;

// Objet collé (U+FFFC), marque d'ordre, espaces sans largeur, marques de sens de lecture : un copier-coller en ajoute, l'écran ne les montre pas.
const INVISIBLES = /[\uFFFC\uFEFF\u200B-\u200F\u202A-\u202E\u2060-\u2069]/g;

/**
 * L'identifiant sans caractère invisible, ni espace au début ou à la fin. Les lettres, accentuées ou
 * arabes, restent. Jamais appliqué au mot de passe, dont chaque caractère compte.
 */
export const identifiantPropre = (texte) => String(texte ?? "").replace(INVISIBLES, "").trim();
