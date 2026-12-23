// Rôle : tuile Mes documents de l’enseignant (MOB-23, lot 7a). Les autres lots restent hors de cette branche.

export const GROUPES_ENSEIGNANT = [
  {
    cle: 'travail',
    rubriques: [{ cle: 'documents', chemin: '/documents' }],
  },
];

export const RUBRIQUES_ENSEIGNANT = GROUPES_ENSEIGNANT.flatMap((g) => g.rubriques);
