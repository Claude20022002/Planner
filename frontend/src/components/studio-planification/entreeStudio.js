/**
 * Entrée de menu du studio de planification (EDT-09 E2). Chef, 22 déc. (question 13 du plan de travail) : elle est
 * pour le planificateur, la direction et l'observateur ; la route reste ouverte à tout compte qui a `planning.lire`.
 * Affichage seulement : le serveur applique le droit et la portée.
 */
import { aDroit } from '../../utils/droits.js';

export const CHEMIN_STUDIO = '/planification/studio';
export const ROLES_DU_MENU = ['resp_planification', 'direction', 'observateur'];

export const voitLEntreeStudio = (user) =>
  aDroit(user, 'planning.lire') && Array.isArray(user?.roles) && user.roles.some((r) => ROLES_DU_MENU.includes(r));
