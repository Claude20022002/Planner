// Rôle : le rôle du dernier compte accueilli, gardé sur le téléphone (`planner.cache.role`, vidé à la déconnexion) ; il sert avant la réponse du serveur : démarrage hors réseau, notification touchée application fermée.
import { ecrireCache, lireCache } from '../cache';
import { roleDe, roleDeLaSession } from './regles';

const CLE_ROLE = 'role';

export const garderRole = (user) => ecrireCache(CLE_ROLE, roleDe(user)).catch(() => {});

/** « etudiant », « enseignant », ou null si rien n'est gardé. */
export const lireRoleGarde = async () => roleDeLaSession(null, (await lireCache(CLE_ROLE).catch(() => null))?.donnees);
