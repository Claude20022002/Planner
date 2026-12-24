/**
 * Ce que le site montre à un compte d'après /auth/me (droits, rôles, responsabilités) : pages ouvertes,
 * préparation, entrées de menu. Affichage seulement, le serveur applique les mêmes règles.
 */
import { DROITS_PAGES } from '../components/layouts/navigation/droitsPages.js';

/**
 * Droits de préparation des emplois du temps (phase P3) : l'administration sur toutes les
 * filières, un enseignant responsable de filière sur les siennes (user.responsabilites).
 */
export const estResponsable = (user) => user?.role === 'enseignant' && (user.responsabilites?.length ?? 0) > 0;

export const peutPreparer = (user) => user?.role === 'admin' || estResponsable(user);

export const filieresGerables = (filieres, user) =>
    user?.role === 'admin' ? filieres : filieres.filter((f) => user?.responsabilites?.includes(f.id_filiere));

/** Le compte porte ce droit nommé (ADM-01) : /auth/me rend la liste `droits`. Affichage seulement, le serveur tranche. */
export const aDroit = (user, droit) => Array.isArray(user?.droits) && user.droits.includes(droit);

/** Le compte porte ce rôle métier (code d'ADM-01, /auth/me rend la liste `roles`), jamais la valeur `role`. */
export const aRole = (user, code) => Array.isArray(user?.roles) && user.roles.includes(code);

/**
 * Une règle de DROITS_PAGES s'applique-t-elle à ce compte ? `droits` : un parmi ; `roles` : un parmi ;
 * donnés ensemble, les deux sont exigés. Sans règle, tout compte connecté passe.
 */
export const regleSatisfaite = (user, regle) => {
  if (!regle) return true;
  const parDroit = !regle.droits || regle.droits.some((d) => aDroit(user, d));
  const parRole = !regle.roles || regle.roles.some((r) => aRole(user, r));
  return parDroit && parRole;
};

/**
 * Une page protégée s'ouvre-t-elle à ce compte (ADM-01 lot d) ? `page` est le motif de sa route ; une page
 * nommée mais absente de la table reste fermée (une faute de frappe ne doit rien ouvrir). Sans page, tout
 * compte connecté passe. Affichage seulement, le serveur applique les mêmes droits.
 */
export const pageOuverte = (user, page = null) => {
  if (page === null) return true;
  if (!Object.hasOwn(DROITS_PAGES, page)) return false;
  return regleSatisfaite(user, DROITS_PAGES[page]);
};

/**
 * Entrées de menu des justificatifs d'absence (VSC-03a) selon les droits du compte : la scolarité traite,
 * l'étudiant dépose. Aucune entrée tant que la fonction est éteinte.
 */
export const entreesJustificatifsPour = (user, actif) => {
  if (!actif) return [];
  return [
    ...(aDroit(user, 'justificatifs.traiter') ? [{ cle: 'justificatifs.navScolarite', chemin: '/gestion/justificatifs', aussi: ['/gestion/justificatifs/guichet'], icone: 'scolarite' }] : []),
    ...(aDroit(user, 'justificatifs.deposer') ? [{ cle: 'justificatifs.navMesAbsences', chemin: '/mes-absences', aussi: [], icone: 'absences' }] : []),
  ];
};
