/**
 * L'adresse de l'avis « Des étudiants sont perdus » (COU-20, avenant 1) : la page de la classe, chez le prof,
 * et le numéro de la séance. Le serveur y reconnaît l'avis pour choisir son texte et l'effacer après le cours ;
 * le téléphone, pour ouvrir la classe et rester silencieux.
 */
const AVIS = /^\/mes-classes\/(\d{1,10})\/(\d{1,10})\?perdu=(\d{1,10})$/;

export const lienAvisPerdus = (idCours, idGroupe, idSeance) => `/mes-classes/${idCours}/${idGroupe}?perdu=${idSeance}`;

/** `{ idCours, idGroupe, idSeance }`, ou null si ce lien n'est pas celui de l'avis. */
export const lireAvisPerdus = (lien) => {
  const trouve = typeof lien === 'string' ? AVIS.exec(lien) : null;
  return trouve ? { idCours: Number(trouve[1]), idGroupe: Number(trouve[2]), idSeance: Number(trouve[3]) } : null;
};
