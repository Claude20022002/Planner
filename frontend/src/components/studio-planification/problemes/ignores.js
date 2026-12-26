/**
 * Problèmes ignorés (EDT-09 P2, question 9) : dans le navigateur seulement, pour la personne, par semaine et par
 * identifiant stable. Stockage de l'onglet (sessionStorage), lu et écrit sous protection : un stockage refusé ou
 * illisible vaut « rien d'ignoré », sans exception. Des identifiants seulement : aucun nom, aucun texte.
 */

export const PREFIXE_IGNORES = 'planner.studio.problemes.ignores.';
/** Au-delà, les plus anciens ignorés sortent : la clé reste petite. */
export const IGNORES_MAX = 500;

export const cleIgnores = (compte, semaine) => `${PREFIXE_IGNORES}${compte ?? 'compte'}.${semaine}`;

const stockageParDefaut = () => {
  try { return globalThis.sessionStorage ?? null; } catch { return null; }
};

/** Les identifiants ignorés de la clé ; un stockage refusé, absent ou abîmé donne un ensemble vide. */
export const lireIgnores = (cle, stockage = stockageParDefaut()) => {
  try {
    const lu = JSON.parse(stockage?.getItem(cle) ?? '[]');
    return new Set(Array.isArray(lu) ? lu.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
};

/** Écrit les ignorés ; rend false si le stockage refuse (la liste reste alors en mémoire seulement). */
export const ecrireIgnores = (cle, ignores, stockage = stockageParDefaut()) => {
  try {
    if (!stockage) return false;
    const liste = [...ignores].slice(-IGNORES_MAX);
    if (liste.length) stockage.setItem(cle, JSON.stringify(liste));
    else stockage.removeItem(cle);
    return true;
  } catch {
    return false;
  }
};

/** Un nouvel ensemble, l'identifiant ajouté ou retiré. */
export const basculerIgnore = (ignores, id) => {
  const suivant = new Set(ignores);
  if (suivant.has(id)) suivant.delete(id);
  else suivant.add(id);
  return suivant;
};
