// Rôle : lire l'adresse d'un lien écrite par le prof : « exemple.org/cours » reçoit https, le reste est refusé avant l'envoi.
const ADRESSE = /^https?:\/\/[^\s/?#.]+(?:\.[^\s/?#.]+)+(?:[/?#]\S*)?$/i;
const SCHEMA = /^[a-z][a-z0-9+.-]*:(?!\d)/i;

/** L'adresse complète, ou null si ce n'en est pas une (2 048 caractères au plus, comme le serveur). */
export const adresseComplete = (saisie) => {
  const texte = String(saisie ?? '').trim();
  const adresse = SCHEMA.test(texte) ? texte : `https://${texte}`;
  return ADRESSE.test(adresse) && adresse.length <= 2048 ? adresse : null;
};
