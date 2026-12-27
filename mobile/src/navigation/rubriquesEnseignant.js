// Rôle : tuiles de la feuille Applications de l'enseignant (MOB-23, lots 1, 3, 4, 5 et 7a ; MOB-16 lot 6) : seulement les lots livrés, sans écran « bientôt ».

/** Lot 1 : Mes classes, Quiz et jeux, Bibliothèque ; lot 5 : Mes quiz et Formulaires ; lots 3 et 7a : Stages encadrés et Mes documents, dans Mon travail. Les lots suivants n'apparaissent pas. */
export const GROUPES_ENSEIGNANT = [
  {
    cle: 'enseigner',
    rubriques: [
      { cle: 'classes', chemin: '/classes' },
      { cle: 'direct', chemin: '/direct' },
      { cle: 'quiz', chemin: '/quiz-enseignant' },
      { cle: 'formulaires', chemin: '/formulaires' },
      // MOB-23, lot 4 : ses projets de filière ; même tuile « Mes projets » que l'étudiant, écrans de l'enseignant
      { cle: 'projets', chemin: '/projets-enseignant' },
    ],
  },
  {
    cle: 'travail',
    rubriques: [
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
