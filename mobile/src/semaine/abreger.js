// Rôle : titres de cours abrégés pour la grille de la semaine : petits mots retirés, mots longs coupés avec un point, jamais au milieu par le retour à la ligne.
const MOTS_VIDES = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'et', 'à', 'au', 'aux', 'en', 'pour', 'sur', 'the', 'of', 'and', 'for', 'to', 'in']);

/** Lettres larges (essai du 9 déc. : « commun. » ne tenait pas là où « Algèbre » tenait) : 1,4 lettre chacune */
const LARGES = new Set(['m', 'w', 'M', 'W']);
export const largeurMot = (mot) => [...mot].reduce((total, c) => total + (LARGES.has(c) ? 1.4 : 1), 0);

/**
 * Titre de cours pour une colonne étroite : sans les petits mots, et chaque mot trop long coupé
 * avant une voyelle, avec un point (« Intelligence Artificielle » → « Intell. Artific. »),
 * pour qu'aucun mot ne soit coupé au milieu par le retour à la ligne. `max` : largeur d'un mot,
 * en lettres moyennes, point compris.
 */
export function abregerCours(nom, max = 8) {
  if (!nom) return '';
  const mots = nom.split(/\s+/).filter(Boolean);
  const utiles = mots.filter((m) => !MOTS_VIDES.has(m.toLowerCase()));
  return (utiles.length ? utiles : mots)
    .map((m) => {
      if (largeurMot(m) <= max) return m;
      let n = m.length - 1;
      while (n > 1 && largeurMot(m.slice(0, n)) + 1 > max) n -= 1;
      const coupe = m.slice(0, n).replace(/[^\p{L}\p{N}]+$/u, '');
      // Finir sur une consonne : « Computi » → « Comput. »
      const sansVoyelle = coupe.replace(/[aeiouyàâäéèêëîïôöùûü]+$/iu, '');
      return `${sansVoyelle.length >= 3 ? sansVoyelle : coupe}.`;
    })
    .join(' ');
}
