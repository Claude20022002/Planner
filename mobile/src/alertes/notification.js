// Rôle : l'écran d'une notification touchée, même application fermée : le rôle gardé à la dernière connexion tient lieu de compte.
import { lireRoleGarde } from '../auth/roleGarde';
import { ecranDeLien } from './liens';

export const ecranDeNotification = async (reponse) =>
  ecranDeLien(reponse?.notification?.request?.content?.data?.lien, await lireRoleGarde());
