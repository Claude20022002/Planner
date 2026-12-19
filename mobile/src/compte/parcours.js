// Rôle : ligne « filière, niveau » du Compte (lot 13u, vocabulaire du 16 déc.). Seulement du texte : un objet sans nom ni code, ou une valeur d'un autre type qu'une chaîne ou un objet, ne s'écrit pas.

const texte = (valeur) => (typeof valeur === 'string' ? valeur.trim() : '');

/** « 4e », « 1re » : l'ordinal que dirait la scolarité, jamais « 4ème ». */
const ordinal = (n) => (Number(n) === 1 ? '1re' : `${Number(n)}e`);

/**
 * Niveau tel que le profil le donne (`/auth/me`, champ `niveau`).
 * « 4ème année », « 4A » ou « 4 » deviennent « 4e année ». Une autre formulation est gardée.
 */
export const libelleNiveau = (niveau) => {
  const brut = texte(niveau);
  if (!brut) return '';
  const seul = brut.match(/^(\d{1,2})\s*(?:ère|ere|ème|eme|e|a)?$/i);
  if (seul) return `${ordinal(seul[1])} année`;
  return brut
    .replace(/(\d{1,2})\s*(?:ère|ere)/gi, (_, n) => ordinal(n))
    .replace(/(\d{1,2})\s*(?:ème|eme)/gi, (_, n) => ordinal(n));
};

/** Nom de la filière, sinon son code. Rien si ce n'est pas du texte. */
export const libelleFiliere = (filiere) => {
  if (typeof filiere === 'string') return filiere.trim();
  if (!filiere || typeof filiere !== 'object') return '';
  return texte(filiere.nom) || texte(filiere.code);
};

/** « Génie informatique, 4e année », ou l'un des deux. Jamais un objet converti en texte. */
export const ligneParcours = (filiere, niveau) => [libelleFiliere(filiere), libelleNiveau(niveau)].filter(Boolean).join(', ');
