// Rôle : liste des étudiants d'une classe (MOB-25, lot A) : tri par nom de famille, recherche sans accents, initiales.
const plat = (texte) => String(texte ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const comparer = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Nom de famille, puis prénom, sans tenir compte des accents ni des capitales */
export const trierEleves = (eleves) => [...eleves].sort((a, b) => comparer(plat(a.nom), plat(b.nom)) || comparer(plat(a.prenom), plat(b.prenom)));

/** Chaque mot cherché doit se trouver dans le nom ou le prénom, dans n'importe quel ordre */
export const chercherEleves = (eleves, recherche) => {
  const mots = plat(recherche).split(/\s+/).filter(Boolean);
  return eleves.filter((e) => mots.every((mot) => `${plat(e.nom)} ${plat(e.prenom)}`.includes(mot)));
};

export const initialesEleve = ({ nom, prenom }) => [nom, prenom].map((x) => [...String(x ?? '').trim()][0]).filter(Boolean).join('').toUpperCase();
