// Rôle : tuiles de la feuille Applications de l'enseignant (MOB-23, lots 1 à 5 et 7a ; MOB-25, lot A ; MOB-30) : seulement les lots livrés, sans écran « bientôt ».

/**
 * Enseigner : Mes classes, Outils, Mes projets ; Mon travail : Mon service, Stages encadrés, Mes documents ; Ressources : Bibliothèque.
 * Les lots suivants n'apparaissent pas. Les sondages se créent dans une classe : ils n'ont plus de tuile.
 */
export const GROUPES_ENSEIGNANT = [
  {
    cle: 'enseigner',
    rubriques: [
      { cle: 'classes', chemin: '/classes' },
      // MOB-30 : les quiz s'ouvrent depuis une classe, « Outils » a pris leur tuile
      { cle: 'outils', chemin: '/outils' },
      // MOB-23, lot 4 : ses projets de filière ; même tuile « Mes projets » que l'étudiant, écrans de l'enseignant
      { cle: 'projets', chemin: '/projets-enseignant' },
    ],
  },
  {
    cle: 'travail',
    rubriques: [
      { cle: 'service', chemin: '/service' },
      { cle: 'stages', chemin: '/stages-encadres' },
      { cle: 'documents', chemin: '/documents' },
    ],
  },
  {
    cle: 'ressources',
    rubriques: [{ cle: 'bibliotheque', chemin: '/bibliotheque' }],
  },
];

export const RUBRIQUES_ENSEIGNANT = GROUPES_ENSEIGNANT.flatMap((g) => g.rubriques);

/** Les tuiles visibles : le lot 1 n'en cache aucune de sa liste. */
export const rubriquesEnseignantVisibles = () => RUBRIQUES_ENSEIGNANT;
