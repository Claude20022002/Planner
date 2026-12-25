/**
 * Recherche locale du tableau du jour (EDT-09 P1, pas 5 ; question 10), pure : les séances dont le texte de carte
 * (module, enseignant, groupe, et la salle quand la carte la porte) contient chaque mot cherché, sans tenir compte des accents ni des
 * majuscules, dans l'ordre de lecture du tableau. Aucune rangée ne se rend à nouveau : les cartes trouvées sont mises
 * en avant par une règle de style générée (`regleDeRecherche`), et la grille porte seulement `data-recherche`.
 */

/** Texte sans accents ni majuscules. */
export const normaliser = (texte) => String(texte ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('fr');

/** Mots de la recherche ; vide si moins de deux caractères en tout. */
export const motsCherches = (recherche) => {
  const net = normaliser(recherche).trim();
  return net.length < 2 ? [] : net.split(/\s+/);
};

/**
 * @param {object[]} rangees les rangées du tableau (`rangeesDe`), dans l'ordre d'affichage
 * @param {object} textes les textes des cartes (`textesDuJour`)
 * @param {string} recherche le texte tapé
 * @returns {{ id: number, cle: string }[]} les séances trouvées et la case où elles sont, chacune une fois
 */
export const chercherSeances = (rangees, textes, recherche) => {
  const mots = motsCherches(recherche);
  if (!mots.length) return [];
  const vues = new Set();
  const trouvees = [];
  for (const r of rangees) {
    if (r.type !== 'ligne') continue;
    for (const laCase of r.cases) {
      for (const s of laCase.seances) {
        if (vues.has(s.id_affectation)) continue;
        const texte = textes.cartes.get(s.id_affectation);
        const botte = normaliser(`${texte?.nom ?? ''} ${texte?.complet ?? ''}`);
        if (mots.every((m) => botte.includes(m))) {
          vues.add(s.id_affectation);
          trouvees.push({ id: s.id_affectation, cle: laCase.cle });
        }
      }
    }
  }
  return trouvees;
};

/**
 * Règle de style qui met en avant les cartes trouvées dans un seul tableau (`portee`, un attribut `data-tdj`).
 * Les identifiants sont des nombres : rien d'autre n'entre dans la règle.
 */
export const regleDeRecherche = (portee, trouvees) => {
  const ids = trouvees.map((x) => Number(x.id)).filter(Number.isInteger);
  if (!ids.length) return '';
  const cibles = ids.map((id) => `[data-tdj="${portee}"] .tdj-carte[data-seance="${id}"]`).join(',');
  return `${cibles}{outline:2px solid currentColor;outline-offset:1px}`;
};
