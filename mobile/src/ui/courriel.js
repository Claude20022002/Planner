// Rôle : accepter une adresse de courriel sûre pour un lien mailto, sans caractère qui ajouterait un destinataire ou un champ.

// Aucun de \s @ ? & # % , ; < > " ' \ / hors du @ ; un point puis au moins deux signes dans le domaine.
const COURRIEL_SUR = /^[^\s@?&#%,;<>"'\\/]+@[^\s@?&#%,;<>"'\\/]+\.[^\s@?&#%,;<>"'\\/]{2,}$/;
const COURRIEL_MAX = 254;

/** L'adresse coupée des espaces, ou null si elle n'est pas sûre pour un mailto. */
export const courrielSur = (valeur) => {
  if (typeof valeur !== 'string') return null;
  const email = valeur.trim();
  return email.length > 0 && email.length <= COURRIEL_MAX && COURRIEL_SUR.test(email) ? email : null;
};
