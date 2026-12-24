// Rôle : tuiles de la feuille Applications de l'enseignant (MOB-23, lot 1) : seulement les lots livrés, sans écran « bientôt ».

/** Lot 1 : Mes classes, Quiz et jeux, Bibliothèque. Les lots suivants n'apparaissent pas. */
export const GROUPES_ENSEIGNANT = [
  {
    cle: 'enseigner',
    rubriques: [
      { cle: 'classes', chemin: '/classes' },
      { cle: 'direct', chemin: '/direct' },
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
