// Rôle : accepter une adresse de contact sûre pour un lien mailto, sans caractère qui ajouterait un destinataire ou un champ.

// Aucun de \s @ ? & # % , ; < > " ' \ / hors du @ ; un point puis au moins deux signes dans le domaine.
const COURRIEL_SUR = /^[^\s@?&#%,;<>"'\\/]+@[^\s@?&#%,;<>"'\\/]+\.[^\s@?&#%,;<>"'\\/]{2,}$/;
const COURRIEL_MAX = 254;

/** Vrai si l'adresse déjà coupée des espaces est sûre pour un mailto, dans la limite de 254 signes. */
export const courrielContactSur = (email) =>
    typeof email === "string" && email.length > 0 && email.length <= COURRIEL_MAX && COURRIEL_SUR.test(email);
