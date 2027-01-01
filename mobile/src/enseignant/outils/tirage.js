// Rôle : tirage au sort d'un étudiant (MOB-30) : chacun passe une fois avant qu'un nom revienne, les absents sont écartés.

export const TOUR_VIDE = { passes: [], absents: [], courant: null };

export const presents = (eleves, tour) => eleves.filter((e) => !tour.absents.includes(e.id_user));

/** Ceux qui peuvent encore être tirés dans ce tour */
export const restants = (eleves, tour) => presents(eleves, tour).filter((e) => !tour.passes.includes(e.id_user));

/** Tire une personne. Tout le monde est passé : un nouveau tour commence, sans redonner aussitôt le même nom. */
export const tirer = (eleves, tour, hasard = Math.random) => {
  const encore = restants(eleves, tour);
  const nouveauTour = !encore.length;
  const base = nouveauTour ? presents(eleves, tour) : encore;
  const candidats = nouveauTour && base.length > 1 ? base.filter((e) => e.id_user !== tour.courant) : base;
  if (!candidats.length) return { ...tour, courant: null };
  const { id_user: id } = candidats[Math.floor(hasard() * candidats.length)];
  return { ...tour, passes: nouveauTour ? [id] : [...tour.passes, id], courant: id };
};

/** Écarte une personne absente, ou la remet dans le tirage */
export const basculerAbsent = (tour, id) => (tour.absents.includes(id)
  ? { ...tour, absents: tour.absents.filter((a) => a !== id) }
  : { passes: tour.passes.filter((p) => p !== id), absents: [...tour.absents, id], courant: tour.courant === id ? null : tour.courant });

/** Une classe d'une seule personne, ou un seul présent : le nom s'affiche sans défiler */
export const doitDefiler = (noms) => (noms?.length ?? 0) > 1;

/**
 * Bande des noms qui défilent : les présents, plusieurs tours, et le nom tiré en dernier.
 * L'animation ne fait que révéler ce que `tirer` a déjà choisi.
 */
export const bandeDesNoms = (noms, nomTire, tours = 8) => {
  if (!noms?.length || !nomTire) return [];
  const bande = [];
  const total = Math.max(noms.length * tours, 12);
  for (let i = 0; i < total - 1; i += 1) bande.push(noms[i % noms.length]);
  bande.push(nomTire);
  return bande;
};
