// Rôle : lectures et écritures de Mes classes (MOB-23, lot 1) : liste, espace, élèves, sections, lecteurs.
import { planner } from '../api/client';

/** Classes de l'enseignant : GET /enseignants/mes-classes, comme la page Mes classes du site. */
export const chargerMesClasses = () => planner('/enseignants/mes-classes');

export const chargerEspace = (idCours, idGroupe) => planner(`/classes/${idCours}/${idGroupe}/supports`);

export const chargerEleves = (idCours, idGroupe) => planner(`/classes/${idCours}/${idGroupe}/eleves`);

/** `precisions` : { nature, objectif }, facultatives */
export const creerSection = (idCours, idGroupe, titre, precisions = {}) =>
  planner(`/classes/${idCours}/${idGroupe}/sections`, { method: 'POST', body: { titre, ...precisions } });

/** Vers d'autres groupes du même module : rend { creees, completees, laissees, groupes } */
export const copierSections = (idCours, idGroupe, groupes) => planner(`/classes/${idCours}/${idGroupe}/sections/copie`, { method: 'POST', body: { groupes } });

export const modifierSection = (idSection, champs) => planner(`/sections-cours/${idSection}`, { method: 'PUT', body: champs });

export const lecteursDuSupport = (idSupport) => planner(`/supports-cours/${idSupport}/lecteurs`);

export const publierSupport = (idSupport, visible) =>
  planner(`/supports-cours/${idSupport}`, { method: 'PUT', body: { visible } });

/** Écrit le descriptif d'un support déjà déposé. Un serveur plus ancien répond sans le garder : c'est un échec, pas un succès muet. */
export const decrireSupport = async (idSupport, description) => {
  const support = await planner(`/supports-cours/${idSupport}`, { method: 'PUT', body: { description } });
  if (support?.description !== description) throw new Error('Descriptif non gardé');
  return support;
};

/** Nombre de supports d'une classe, d'après l'espace. */
export const compterSupports = (espace) =>
  (espace?.sections ?? []).reduce((n, s) => n + (s.supports?.length ?? 0), 0);

/** Élève montré : nom et prénom seulement, même si la route renvoyait un e-mail ou un téléphone. */
export const eleveAffiche = (eleve) => ({
  id_user: eleve.id_user,
  nom: eleve.nom,
  prenom: eleve.prenom,
});

export const TITRES_SECTIONS = ['Cours', 'TP', 'TD'];
