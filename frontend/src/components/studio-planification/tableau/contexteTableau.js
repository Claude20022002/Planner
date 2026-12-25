/**
 * Contexte du tableau du jour (EDT-09 P1), pur : index du jeu de la semaine et des libellés, lu une fois par modèle.
 * Le jeu ne porte aucun nom (`semaine.js`) ; les noms viennent des libellés (`libelles.js`), qui peuvent manquer :
 * chaque lecture rend alors `null`, jamais une erreur.
 */

const parId = (liste, cle) => new Map((liste ?? []).map((x) => [x[cle], x]));

/** Comparaison des noms : sans casse ni accent, nombres dans l'ordre (« B2 » avant « B12 »), vides en dernier. */
export const comparerNoms = (a, b) => {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};

/** Libellé d'une entité (`groupes`, `salles`, `enseignants`, `cours`, `campus`, `filieres`) par son identifiant, ou null. */
export const libelleDe = (libelles, famille, id) => (id == null ? null : libelles?.[famille]?.[id] ?? null);

/** Nom affiché d'un enseignant : « nom prénom » pour le tri, null s'il n'est pas nommé. */
export const nomDeTri = (personne) => (personne ? [personne.nom, personne.prenom].filter(Boolean).join(' ') || null : null);

/**
 * @param {object} jeu le jeu complet de la semaine
 * @param {object} libelles les libellés de la semaine
 * @param {object} options campus (id ou null), estDansLaPortee(groupe) : vrai par défaut (compte à portée école)
 */
export const contexteDe = (jeu, libelles, { campus = null, estDansLaPortee = () => true } = {}) => {
  const groupes = parId(jeu.groupes, 'id_groupe');
  const enfants = new Map();
  for (const g of jeu.groupes ?? []) {
    if (g.id_groupe_parent == null) continue;
    if (!enfants.has(g.id_groupe_parent)) enfants.set(g.id_groupe_parent, []);
    enfants.get(g.id_groupe_parent).push(g.id_groupe);
  }
  const enseignements = parId(jeu.enseignements, 'id_enseignement');
  const groupeDansLaPortee = (id) => {
    const g = groupes.get(id);
    return g ? Boolean(estDansLaPortee(g)) : true;
  };
  return {
    jeu,
    libelles: libelles ?? {},
    campus,
    groupes,
    enfants,
    enseignements,
    salles: parId(jeu.salles, 'id_salle'),
    enseignants: parId(jeu.enseignants, 'id_user'),
    creneaux: parId(jeu.creneaux, 'id_creneau'),
    groupeDansLaPortee,
    /** Une séance est dans la portée du compte si son groupe l'est (une salle n'a pas de portée, décision du 23 déc.). */
    seanceDansLaPortee: (s) => groupeDansLaPortee(s.id_groupe),
    /** Co-enseignants de l'enseignement d'une séance. */
    coEnseignantsDe: (s) => enseignements.get(s.id_enseignement)?.co_enseignants ?? [],
  };
};

/** Descendants d'un groupe (TD et TP d'une promotion), sans lui-même ; protégé contre une boucle de parents. */
export const descendantsDe = (contexte, idGroupe) => {
  const vus = new Set([idGroupe]);
  const pile = [...(contexte.enfants.get(idGroupe) ?? [])];
  const sortie = [];
  while (pile.length) {
    const id = pile.pop();
    if (vus.has(id)) continue;
    vus.add(id);
    sortie.push(id);
    pile.push(...(contexte.enfants.get(id) ?? []));
  }
  return sortie;
};

/** Ancêtres d'un groupe, du parent à la racine ; protégé contre une boucle. */
export const ancetresDe = (contexte, idGroupe) => {
  const sortie = [];
  const vus = new Set([idGroupe]);
  for (let p = contexte.groupes.get(idGroupe)?.id_groupe_parent; p != null && !vus.has(p); p = contexte.groupes.get(p)?.id_groupe_parent) {
    vus.add(p);
    sortie.push(p);
  }
  return sortie;
};

/** Les campus qui ont au moins une salle, par nom (le filtre de campus de la barre, en Salles). */
export const campusDesSalles = (libelles) => {
  const avecSalle = new Set(Object.values(libelles?.salles ?? {}).map((s) => Number(s?.id_campus)).filter(Number.isInteger));
  return Object.entries(libelles?.campus ?? {})
    .map(([id, c]) => ({ id: Number(id), nom: c?.nom ?? '' }))
    .filter((c) => avecSalle.has(c.id))
    .sort((a, b) => comparerNoms(a.nom, b.nom));
};
