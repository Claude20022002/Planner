/**
 * Filtrage des tableaux du summary selon scénario, tension, solveur, fils, profil.
 */

/**
 * @typedef {{ scenario?: string, tension?: string, solver?: string, threads?: string, profile?: string }} Filtres
 */

/** @param {Filtres} f @param {Record<string, unknown>} row */
export function correspond(f, row) {
  if (f.scenario && row.scenario !== f.scenario) return false;
  if (f.solver && row.solver !== f.solver) return false;
  if (f.profile && row.profile !== f.profile) return false;
  if (f.threads !== undefined && f.threads !== '' && f.threads !== null) {
    if (Number(row.threads) !== Number(f.threads)) return false;
  }
  if (f.tension !== undefined && f.tension !== '') {
    const t = row.tension == null ? '∅' : String(row.tension);
    if (t !== f.tension) return false;
  }
  return true;
}

/** @param {object[]} rows @param {Filtres} f */
export function filtrer(rows, f) {
  if (!rows) return [];
  return rows.filter((r) => correspond(f, r));
}

/** Options uniques pour peupler les listes. */
export function optionsDepuis(summary) {
  const runs = summary?.runs ?? [];
  const uniq = (key, map = (x) => x) =>
    [...new Set(runs.map((r) => map(r[key])))].sort((a, b) =>
      String(a).localeCompare(String(b), 'fr'),
    );

  return {
    scenarios: uniq('scenario'),
    tensions: uniq('tension', (t) => (t == null ? '∅' : t)),
    solvers: uniq('solver'),
    threads: uniq('threads', (t) => Number(t)).sort((a, b) => a - b),
    profiles: uniq('profile'),
  };
}
