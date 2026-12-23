/**
 * Message d'une écriture refusée du référentiel. Les refus d'EDT-01 arrivent avec un code stable :
 * l'écran les dit dans la langue choisie, règle et solution. Les autres gardent le texte du serveur.
 */
const CLES = {
  STRUCTURE_DEJA_PLANIFIEE: 'gestion.structureDejaPlanifiee',
  PLANNING_EN_COURS: 'gestion.planningEnCours',
};

export const messageErreurReferentiel = (error, t) => {
  const donnees = error?.response?.data;
  const cle = CLES[donnees?.code];
  if (cle) return t(cle);
  return donnees?.error || donnees?.errors?.[0]?.message || error?.message;
};
