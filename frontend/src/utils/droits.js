/**
 * Ce que le site montre à un compte d'après /auth/me (droits, rôles, responsabilités) : pages ouvertes,
 * préparation, entrées de menu. Affichage seulement, le serveur applique les mêmes règles.
 */
import { DROITS_PAGES } from '../components/layouts/navigation/droitsPages.js';

/**
 * Préparation des emplois du temps (phase P3), lue dans les droits (ADM-01 lot d) : le responsable pédagogique
 * prépare (`preparation.ecrire`), dans sa portée. `estResponsable` et `peutPreparer` disent la même chose depuis
 * que le responsable de filière est un responsable pédagogique à portée « filière ».
 */
export const estResponsable = (user) => aDroit(user, 'preparation.ecrire');

export const peutPreparer = (user) => estResponsable(user);

/**
 * Filières qu'un écran de gestion propose : toutes, sauf pour un responsable pédagogique dont toutes les portées
 * sont des filières (les siennes, et ses `responsabilites`). La direction et la scolarité, qui lisent, voient tout ;
 * le serveur filtre de toute façon les listes et refuse hors portée.
 */
export const filieresGerables = (filieres, user) => {
  const portees = (user?.portees ?? []).filter((p) => p.role === 'resp_pedagogique');
  const restreint = aRole(user, 'resp_pedagogique') && portees.length > 0 && portees.every((p) => p.id_filiere);
  if (!restreint) return filieres;
  const ids = new Set([...portees.map((p) => p.id_filiere), ...(user?.responsabilites ?? [])]);
  return filieres.filter((f) => ids.has(f.id_filiere));
};

/** Le compte porte ce droit nommé (ADM-01) : /auth/me rend la liste `droits`. Affichage seulement, le serveur tranche. */
export const aDroit = (user, droit) => Array.isArray(user?.droits) && user.droits.includes(droit);

/** Le compte porte ce rôle métier (code d'ADM-01, /auth/me rend la liste `roles`), jamais la valeur `role`. */
export const aRole = (user, code) => Array.isArray(user?.roles) && user.roles.includes(code);

/**
 * Une règle de DROITS_PAGES s'applique-t-elle à ce compte ? `droits` : un parmi ; `roles` : un parmi ;
 * donnés ensemble, les deux sont exigés. Une liste de règles : une parmi (un rôle ou un droit). Sans règle,
 * tout compte connecté passe.
 */
export const regleSatisfaite = (user, regle) => {
  if (!regle) return true;
  if (Array.isArray(regle)) return regle.some((une) => regleSatisfaite(user, une));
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
