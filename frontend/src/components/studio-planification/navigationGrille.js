/**
 * Navigation au clavier dans la grille du studio (EDT-09 E2, question 7), pure. Les éléments sont les séances
 * (avant le choix) ou les cases (après le choix d'une séance, pas 4), chacun repéré par sa colonne (jour), sa ligne
 * (bande horaire) et son rang dans la case. La grille est régulière : on garde la position jour et ligne, sans
 * géométrie (écart au guide `spatial-navigation`, noté au plan de travail, § 6). Sans voisin, la fonction rend
 * `null` : l'appelant n'appelle pas `preventDefault()` et le défilement natif continue.
 */
const ordre = (a, b) => a.ligne - b.ligne || a.rang - b.rang;
const lecture = (a, b) => a.colonne - b.colonne || ordre(a, b);

/** Élément de la colonne voisine le plus proche de la ligne courante (même ligne d'abord, puis la plus proche). */
const auPlusPres = (candidats, courant) => candidats
  .sort((a, b) => Math.abs(a.ligne - courant.ligne) - Math.abs(b.ligne - courant.ligne) || a.ligne - b.ligne || a.rang - b.rang)[0];

/**
 * @param {object[]} elements { cle, colonne, ligne, rang }
 * @param {string} cle élément qui a le focus
 * @param {string} touche `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`
 * @param {object} options { rtl, ctrl } : en arabe, gauche et droite s'inversent (la semaine se lit de droite à gauche)
 * @returns {string|null} la clé de l'élément suivant, ou null
 */
export const voisin = (elements, cle, touche, { rtl = false, ctrl = false } = {}) => {
  const courant = elements.find((e) => e.cle === cle);
  if (!courant) return elements.length ? [...elements].sort(lecture)[0].cle : null;
  const tries = [...elements].sort(lecture);
  if (touche === 'Home' || touche === 'End') {
    const portee = ctrl ? tries : tries.filter((e) => e.ligne === courant.ligne);
    const cible = touche === 'Home' ? portee[0] : portee[portee.length - 1];
    return cible && cible.cle !== cle ? cible.cle : null;
  }
  if (touche === 'ArrowDown' || touche === 'ArrowUp') {
    const colonne = elements.filter((e) => e.colonne === courant.colonne).sort(ordre);
    const i = colonne.findIndex((e) => e.cle === cle) + (touche === 'ArrowDown' ? 1 : -1);
    return colonne[i]?.cle ?? null;
  }
  if (touche !== 'ArrowLeft' && touche !== 'ArrowRight') return null;
  const versLaFin = (touche === 'ArrowRight') !== rtl;
  const colonnes = [...new Set(elements.map((e) => e.colonne))].sort((a, b) => a - b);
  const suivantes = versLaFin ? colonnes.filter((c) => c > courant.colonne) : colonnes.filter((c) => c < courant.colonne).reverse();
  if (!suivantes.length) return null;
  return auPlusPres(elements.filter((e) => e.colonne === suivantes[0]), courant).cle;
};

/** Séances de la grille, repérées par jour, bande et rang dans la case, pour la navigation. */
export const elementsDe = ({ colonnes, lignes, cases }) => colonnes.flatMap((c, colonne) => lignes.flatMap((l, ligne) =>
  (cases.get(`${c.date}|${l.cle}`)?.seances ?? []).map((s, rang) => ({ cle: `s${s.id_affectation}`, colonne, ligne, rang, seance: s }))));

/** Cases de la grille (après le choix d'une séance), repérées par jour et bande. */
export const elementsCasesDe = ({ colonnes, lignes, cases }) => colonnes.flatMap((c, colonne) => lignes.flatMap((l, ligne) =>
  (cases.has(`${c.date}|${l.cle}`) ? [{ cle: `c${c.date}|${l.cle}`, colonne, ligne, rang: 0, laCase: cases.get(`${c.date}|${l.cle}`) }] : [])));

/** Clé de la case qui porte cette séance. */
export const cleDeLaCaseDe = ({ cases }, seance) => {
  const ici = [...cases.values()].find((c) => c.seances.some((s) => s.id_affectation === seance.id_affectation));
  return ici ? `c${ici.date}|${ici.ligne}` : null;
};

/**
 * Mêmes éléments, en une colonne (sous 700 px, plan de travail § 13) : la liste range les cases jour après jour, donc
 * la ligne devient le rang de la case dans la liste. Haut et bas suivent la liste ; gauche et droite n'ont plus de voisin.
 */
export const enListe = (elements, nombreDeLignes) => elements.map((e) => ({ ...e, colonne: 0, ligne: e.colonne * nombreDeLignes + e.ligne }));

/**
 * L'élément actif, s'il est dans cette case (la case elle-même ou l'une de ses séances), sinon null. Une case ne reçoit
 * que ce qui la concerne : quand le focus bouge, seules la case quittée et la case atteinte se rendent à nouveau.
 */
export const cleActiveDans = (cle, laCase) => (laCase && cle
  && (cle === `c${laCase.date}|${laCase.ligne}` || laCase.seances.some((s) => cle === `s${s.id_affectation}`)) ? cle : null);

/** Entrée seule suit le rôle de l'élément actif dans la grille. */
export const actionEntree = (e, element, choisie, peutEcrire) => {
  if (!element || e.key !== 'Enter' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return null;
  if (element.laCase) return choisie && peutEcrire ? 'deposer' : 'detail';
  return element.seance && !choisie ? 'choisir' : null;
};

/** Touches que la grille traite ; les autres (Tab, lettres, Échap) passent. */
export const TOUCHES_DE_NAVIGATION = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
