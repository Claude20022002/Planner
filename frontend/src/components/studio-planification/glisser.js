/**
 * Glisser d'une séance sur la grille du studio (EDT-09 E3b) : Pointer Events, sans dépendance.
 * Module pur pour le seuil, la case sous le pointeur, le forçage et la décision du dépôt.
 * Le module ne connaît qu'une « case » (`data-case`) : le tableau du jour (N-a) le reprendra.
 */

export const SEUIL_PX = 4;

export const depasseSeuil = (dx, dy, seuil = SEUIL_PX) => Math.hypot(dx, dy) >= seuil;

/** Case de la grille sous le pointeur, ou null. `racine` limite la recherche à la grille. */
export const caseSousPointeur = (x, y, racine = globalThis.document) => {
  const el = racine?.elementFromPoint?.(x, y) ?? globalThis.document?.elementFromPoint?.(x, y);
  const cellule = el?.closest?.('[data-case]');
  if (!cellule) return null;
  if (racine && racine !== globalThis.document && !racine.contains?.(cellule) && racine !== cellule) return null;
  return cellule.getAttribute('data-case');
};

/** Bloquants tous forçables : au moins un, aucun `forceable: false` (évaluateur partagé, pas de liste du studio). */
export const bloquantsForcables = (violations) => {
  const bloquants = (violations ?? []).filter((v) => v.bloquant);
  return bloquants.length > 0 && bloquants.every((v) => v.forceable !== false);
};

/**
 * Décision au dépôt : poser, demander le forçage, refuser, ou ignorer (case actuelle, verdict absent).
 * `peutForcer` : le compte a `planning.forcer`.
 */
export const decisionDuDepot = ({ verdict, violations, peutForcer }) => {
  if (!verdict || verdict === 'actuel' || verdict === 'calcul') return { action: 'ignorer' };
  if (verdict === 'possible' || verdict === 'possible_mais') return { action: 'poser' };
  if (verdict === 'impossible' && peutForcer && bloquantsForcables(violations)) return { action: 'forcer' };
  return { action: 'refuser' };
};

/** Pose voulue d'après la case cible : date et créneau de la case, salle et enseignant inchangés. */
export const poseDeLaCase = (laCase) => (laCase
  ? { date_seance: laCase.date, id_creneau: laCase.id_creneau }
  : null);
