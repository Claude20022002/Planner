// Rôle : cibles d'annonce que le serveur accorde à l'enseignant (MOB-16, lot 2) : le groupe est-il publiable, et une annonce dont la réponse s'est perdue est-elle partie.
import { planner } from '../api/client';

/** Délai dans lequel une annonce retrouvée dans les envois passe pour celle qui vient d'être publiée */
export const DELAI_RETROUVER_MS = 10 * 60 * 1000;

/** Portées, publics et groupes autorisés (COU-12, GET /annonces/cibles) */
export const chargerCibles = () => planner('/annonces/cibles');

/**
 * `{ id, nom }` quand le serveur propose ce groupe au public étudiant ; `null` s'il ne le propose pas
 * (ou si l'interrupteur des annonces est fermé : `publics` vide) ; `undefined` si les cibles n'ont pas pu être lues.
 */
export const groupePublie = (cibles, idGroupe) => {
  if (!cibles || typeof cibles !== 'object') return undefined;
  if (!(cibles.publics ?? []).includes('etudiants')) return null;
  const groupe = (cibles.groupes ?? []).find((g) => String(g.id) === String(idGroupe));
  return groupe ? { id: groupe.id, nom: groupe.nom } : null;
};

/**
 * Après une réponse perdue : l'annonce de même titre, pour ce groupe, publiée il y a moins de 10 minutes.
 * La retrouver évite de la publier deux fois (MOB-16, § 7 ter, B).
 */
export const retrouverPublication = (envoyees, { titre, nomGroupe, maintenant = new Date() }) =>
  (Array.isArray(envoyees) ? envoyees : []).find((a) => {
    if (a?.titre !== titre) return false;
    // Le nom entier : la même annonce publiée pour « TD10 » n'est pas celle de « TD1 »
    if (nomGroupe && a.cible !== `Groupe ${nomGroupe}`) return false;
    const ecart = maintenant.getTime() - new Date(a.date).getTime();
    return ecart >= -60_000 && ecart < DELAI_RETROUVER_MS;
  }) ?? null;
