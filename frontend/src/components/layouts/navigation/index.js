/**
 * Navigation du site (ADM-01 lot d) : les applications du compte (catalogue et rubriques), le menu d'une page
 * commune, les onglets du bas et les titres. Le menu d'une application est celui de ses rubriques (UIX-14 § 4.1).
 */
import { construireApplications } from '../../applications/catalogue.js';
import { aRole } from '../../../utils/droits.js';
import { COMMUNES, ONGLETS, RUBRIQUES } from './rubriques.js';
import { ICONES } from './icones.jsx';

export { cleDuTitre, RUBRIQUES_PARENTES } from './titres.js';

/** Une entrée prête pour le menu : son icône dessinée à la place de son nom. */
const dessinee = (entree) => ({ ...entree, icon: ICONES[entree.icon] });
const RUBRIQUES_DESSINEES = RUBRIQUES.map(dessinee);

/** Les applications que les droits du compte ouvrent, propriétaires d'abord. `contexte` : { accesProjets }. */
export const applicationsDe = (user, contexte = {}) => construireApplications(user, RUBRIQUES_DESSINEES, contexte);

/** Menu d'une page qui n'est dans aucune application du compte : les entrées communes (Q6). */
export const navigationFor = () => [{ items: COMMUNES.map(dessinee) }];

/** Onglets du bas sur téléphone : Espace enseignant (enseignant, intervenant), Portail étudiant, sinon aucun. */
export const bottomTabsFor = (user) => {
  const espace = aRole(user, 'enseignant') || aRole(user, 'intervenant') ? 'enseignant' : aRole(user, 'etudiant') ? 'etudiant' : null;
  return espace ? [...ONGLETS[espace], ...ONGLETS.communs].map(dessinee) : [];
};
