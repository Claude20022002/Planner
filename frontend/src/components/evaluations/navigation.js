// Entrées d'évaluation ouvertes par les droits nommés du compte.
import { aDroit } from '../../utils/droits.js';

export function accesJury(compte) {
  return ['notes.jury.designer', 'notes.jury.deliberer', 'notes.jury.publier'].some((droit) => aDroit(compte, droit));
}

const entrees = [
  ['titreMaquette', '/evaluations/maquette', 'notes.maquette.ecrire'],
  ['titreGestion', '/evaluations/gestion', 'notes.lire.gestion'],
  ['titreJury', '/evaluations/jury', null],
  ['titreSaisie', '/evaluations/saisie', 'notes.saisir'],
  ['titreParametres', '/evaluations/parametres', 'parametres.modifier'],
  ['titreResultats', '/mes-resultats', 'notes.lire.siennes'],
];

export const titresEvaluations = Object.fromEntries(entrees.map(([titre, path]) => [path, 'evaluations.' + titre]));

export function entreesEvaluations(compte) {
  return entrees.filter(([, , droit]) => droit ? aDroit(compte, droit) : accesJury(compte))
    .map(([, path]) => ({ key: titresEvaluations[path], path }));
}
