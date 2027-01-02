/**
 * Recherche et ignorés de l'onglet « Problèmes » (EDT-09 P2), purs. La recherche ne tient compte ni de la casse
 * ni des accents ; un problème ignoré reste dans sa section, en bas ; une section sans résultat disparaît.
 * Le compte de l'onglet est celui des problèmes non ignorés (plan, question 5).
 */

export const normaliser = (texte) => String(texte ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/**
 * @param {object[]} sections celles de la route
 * @param {object} options recherche (texte), ignores (Set d'identifiants), texteDe (problème → texte)
 * @returns {object[]} les sections filtrées ; chaque problème porte `ignore`
 */
export const filtrerSections = (sections, { recherche = '', ignores = new Set(), texteDe }) => {
  const cherche = normaliser(recherche);
  return sections.map((s) => {
    const trouves = s.problemes
      .filter((p) => !cherche || normaliser(texteDe(p)).includes(cherche))
      .map((p) => ({ ...p, ignore: ignores.has(p.id) }));
    return { ...s, problemes: [...trouves.filter((p) => !p.ignore), ...trouves.filter((p) => p.ignore)] };
  }).filter((s) => s.problemes.length);
};

/** Compte de l'onglet : problèmes non ignorés, et parmi eux les bloquants. */
export const compteOnglet = (sections, ignores = new Set()) => {
  const restants = sections.flatMap((s) => s.problemes).filter((p) => !ignores.has(p.id));
  return { problemes: restants.length, bloquants: restants.filter((p) => p.gravite === 'bloquant').length };
};

/** Première correction d'un problème qui a un geste chez S2 (le lien de la ligne), ou null. */
export const premiereCorrection = (p, actions = {}) => p.corrections.find((c) => typeof actions[c.action] === 'function') ?? null;
