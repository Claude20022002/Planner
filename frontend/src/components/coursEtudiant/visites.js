/**
 * Dates de ma dernière visite de chaque cours, gardées dans ce navigateur pour marquer « Nouveau » (COU-16).
 * Seulement des identifiants de cours et des dates, par compte. Stockage indisponible : rien n'est marqué.
 */
const cle = (idUser) => `planner.cours.vus.${idUser}`;

/** `{ idCours: date ISO }` */
export const lireVisites = (idUser) => {
  try {
    const lues = JSON.parse(localStorage.getItem(cle(idUser)));
    return lues && typeof lues === 'object' ? lues : {};
  } catch {
    return {};
  }
};

const ecrire = (idUser, visites) => {
  try {
    localStorage.setItem(cle(idUser), JSON.stringify(visites));
  } catch {
    // Navigation privée ou stockage plein : la page marche sans la mention « Nouveau »
  }
  return visites;
};

export const marquerVisite = (idUser, idCours, maintenant = new Date()) => ecrire(idUser, { ...lireVisites(idUser), [idCours]: maintenant.toISOString() });

/** Un cours vu pour la première fois prend l'instant présent pour repère : tout n'est pas « nouveau » le premier jour. */
export const poserReperes = (idUser, cours, maintenant = new Date()) =>
  ecrire(idUser, { ...Object.fromEntries(cours.map((c) => [c.id_cours, maintenant.toISOString()])), ...lireVisites(idUser) });
