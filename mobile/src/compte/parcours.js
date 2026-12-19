// Rôle : ligne « filière, année » du Compte (lot 13u). Seulement du texte : un objet sans nom ni code, ou une valeur d'un autre type qu'une chaîne ou un objet, ne s'écrit pas.

const texte = (valeur) => (typeof valeur === 'string' ? valeur.trim() : '');

/** Nom de la filière, sinon son code. Rien si ce n'est pas du texte. */
export const libelleFiliere = (filiere) => {
  if (typeof filiere === 'string') return filiere.trim();
  if (!filiere || typeof filiere !== 'object') return '';
  return texte(filiere.nom) || texte(filiere.code);
};

/** « Nom, année », ou l'un des deux. Jamais un objet converti en texte. */
export const ligneParcours = (filiere, niveau) => [libelleFiliere(filiere), texte(niveau)].filter(Boolean).join(', ');
