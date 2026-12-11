/**
 * Droits de préparation des emplois du temps (phase P3) : l'administration sur toutes les
 * filières, un enseignant responsable de filière sur les siennes (user.responsabilites,
 * renvoyé par /auth/me). Le serveur applique les mêmes règles ; ceci ne fait que l'affichage.
 */
export const estResponsable = (user) => user?.role === 'enseignant' && (user.responsabilites?.length ?? 0) > 0;

export const peutPreparer = (user) => user?.role === 'admin' || estResponsable(user);

export const filieresGerables = (filieres, user) =>
    user?.role === 'admin' ? filieres : filieres.filter((f) => user?.responsabilites?.includes(f.id_filiere));

/** Le compte porte ce droit nommé (ADM-01) : /auth/me rend la liste `droits`. Affichage seulement, le serveur tranche. */
export const aDroit = (user, droit) => Array.isArray(user?.droits) && user.droits.includes(droit);

/**
 * Une route protégée s'ouvre-t-elle à ce compte ? Le rôle d'ancien modèle (ou le responsable de filière) s'applique
 * quand la route en demande un ; le droit nommé (`requiredDroit`) s'y ajoute. Seul, le droit suffit : un compte de
 * la scolarité n'a pas forcément le rôle « admin ». Donné avec un rôle, les deux sont exigés (règle de S3, fusionnée
 * avec VSC-03a). Affichage seulement, le serveur applique les mêmes droits.
 */
export const routeAutorisee = (user, { requiredRole = null, allowResponsable = false, requiredDroit = null } = {}) => {
  const parRole = requiredRole === null || [].concat(requiredRole).includes(user?.role) || (allowResponsable && estResponsable(user));
  return parRole && (!requiredDroit || aDroit(user, requiredDroit));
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
