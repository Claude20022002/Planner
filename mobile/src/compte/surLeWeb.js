// Rôle : espaces ouverts depuis le Compte sur le site déjà connecté (Planner et Bibliothèque seulement).
import { ESPACES, adresseEspace } from '../../../shared/espaces.js';

/** Planner et la Bibliothèque, s'ils ont une adresse web pour ce rôle. Le quiz n'y est pas : pas de redondance avec le scan. */
export const espacesPourLeWeb = (role) => ESPACES
  .filter((espace) => espace.code === 'planner' || espace.code === 'bibliotheque')
  .map((espace) => ({ code: espace.code, titre: espace.titre, adresse: adresseEspace(espace.code, { role }) }))
  .filter((espace) => espace.adresse);
