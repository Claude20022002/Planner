// Rôle : logos des tuiles de la feuille Applications (avenant 6, lot 13h) : chaque rubrique prend le logo de son module dans shared/icones/modules/, requis comme ressource et rendu par LocalSvg.

/**
 * Metro range déjà `.svg` parmi les ressources et surveille `shared/` : pas de transformateur ni de fichier généré.
 * Quand Fahd livre un nouveau logo sous le même nom (VIT-09e), l'application le prend sans changement.
 * La tuile fait 56 px, au-dessus de `TAILLE_PETIT_MAX` (32) : le dessin détaillé (`<id>.svg`).
 * Idées n'a pas encore de logo : sa tuile garde l'icône Lucide (coordinateur, 14 déc., question 1 de l'avenant 6).
 */
export const LOGOS_RUBRIQUES = {
  cours: { module: 'cours', ressource: require('../../../shared/icones/modules/cours.svg') },
  absences: { module: 'presences', ressource: require('../../../shared/icones/modules/presences.svg') },
  examens: { module: 'evaluations', ressource: require('../../../shared/icones/modules/evaluations.svg') },
  calendrier: { module: 'planning', ressource: require('../../../shared/icones/modules/planning.svg') },
  documents: { module: 'documents', ressource: require('../../../shared/icones/modules/documents.svg') },
  finance: { module: 'frais', ressource: require('../../../shared/icones/modules/frais.svg') },
  stage: { module: 'stages', ressource: require('../../../shared/icones/modules/stages.svg') },
  bibliotheque: { module: 'bibliotheque', ressource: require('../../../shared/icones/modules/bibliotheque.svg') },
  classes: { module: 'cours', ressource: require('../../../shared/icones/modules/cours.svg') },
  direct: { module: 'activites', ressource: require('../../../shared/icones/modules/activites.svg') },
  service: { module: 'planning', ressource: require('../../../shared/icones/modules/planning.svg') },
  quiz: { module: 'evaluations', ressource: require('../../../shared/icones/modules/evaluations.svg') },
  formulaires: { module: 'activites', ressource: require('../../../shared/icones/modules/activites.svg') },
};

/** Le logo d'une rubrique, ou null : la tuile garde alors son icône Lucide. */
export const logoDe = (cle) => LOGOS_RUBRIQUES[cle] ?? null;

/**
 * Logos par module, pour le rond des lignes du fil des alertes (lot 13o, 48 px : le dessin détaillé).
 * Annonces et Activités ne servent qu'ici.
 */
export const LOGOS_MODULES = {
  annonces: require('../../../shared/icones/modules/annonces.svg'),
  activites: require('../../../shared/icones/modules/activites.svg'),
  cours: LOGOS_RUBRIQUES.cours.ressource,
  documents: LOGOS_RUBRIQUES.documents.ressource,
  evaluations: LOGOS_RUBRIQUES.examens.ressource,
  planning: LOGOS_RUBRIQUES.calendrier.ressource,
  presences: LOGOS_RUBRIQUES.absences.ressource,
};

/** La ressource du logo d'un module, ou null. */
export const logoModule = (module) => LOGOS_MODULES[module] ?? null;
