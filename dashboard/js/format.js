/**
 * Formatage des valeurs du summary : null → « — », jamais 0 forcé.
 */

/** @param {unknown} v @param {number} [digits=2] */
export function fmtNombre(v, digits = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (typeof v !== 'number') return String(v);
  if (Math.abs(v) >= 1000 || (Math.abs(v) > 0 && Math.abs(v) < 0.01)) {
    return v.toExponential(digits);
  }
  return v.toLocaleString('fr-FR', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
}

/** @param {{ value: number|null, lo: number|null, hi: number|null, n: number }|null|undefined} ic */
export function fmtIc(ic, digits = 2) {
  if (!ic || ic.value === null || ic.value === undefined) return '—';
  const v = fmtNombre(ic.value, digits);
  if (ic.lo == null || ic.hi == null) return `${v} (n=${ic.n})`;
  return `${v} [${fmtNombre(ic.lo, digits)} ; ${fmtNombre(ic.hi, digits)}] (n=${ic.n})`;
}

/** @param {number|null|undefined} v */
export function fmtSecondes(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (v < 1) return `${fmtNombre(v * 1000, 0)} ms`;
  if (v < 60) return `${fmtNombre(v, 2)} s`;
  return `${fmtNombre(v / 60, 1)} min`;
}

/** @param {string|null|undefined} v */
export function fmtTexte(v) {
  if (v === null || v === undefined || v === '') return '—';
  return String(v);
}
