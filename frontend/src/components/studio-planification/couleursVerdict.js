/**
 * Couleur du verdict d'une case, selon le thème (EDT-09 E3b, revue d'accessibilité du 24 déc., A1).
 * En clair, les teintes foncées d'E2 ; en sombre (papier #172338), les teintes claires : le mot garde
 * 4,5:1 sur sa pastille teintée à 12 % (WCAG 1.4.3), l'icône seule au moins 3:1.
 */

export const COULEURS_VERDICT = {
  possible: { clair: 'success.dark', sombre: 'success.main' },
  possible_mais: { clair: 'warning.dark', sombre: 'warning.light' },
  impossible: { clair: 'error.main', sombre: 'error.light' },
  actuel: { clair: 'primary.main', sombre: 'primary.main' },
  calcul: { clair: 'text.secondary', sombre: 'text.secondary' },
};

/** Chemin de la palette (« success.dark ») d'un verdict dans un mode (`light` ou `dark`). */
export const cheminCouleur = (etat, mode) => COULEURS_VERDICT[etat]?.[mode === 'dark' ? 'sombre' : 'clair'];

/** Valeur de la couleur dans le thème, pour une propriété `sx` écrite en fonction du thème. */
export const couleurVerdict = (etat) => (theme) => {
  const chemin = cheminCouleur(etat, theme.palette.mode);
  return chemin?.split('.').reduce((o, k) => o?.[k], theme.palette);
};
