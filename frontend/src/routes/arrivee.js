/**
 * Adresse d'arrivée d'un compte : la grille des applications dès qu'il a un rôle,
 * la page publique sinon. Les six renvois d'après connexion, mot de passe, sécurité,
 * rôle refusé et sélecteur d'espaces lisent cette fonction.
 */
export const ARRIVEE = '/applications';

/** @param {string|null|undefined} role */
export const adresseArrivee = (role) => (role ? ARRIVEE : '/');
