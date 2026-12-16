// Prépare la proposition de catalogue et les codes stables avant enregistrement.
export const CODES_INITIAUX = ['controle_continu', 'examen_ecrit', 'tp', 'oral', 'projet'];

export function nouveauCodeType(libelle, types) {
  const base = libelle.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '_').slice(0, 70).replace(/^_+|_+$/g, '') || 'type';
  const codes = new Set(types.map(({ code }) => code));
  let code = base;
  for (let suffixe = 2; codes.has(code); suffixe += 1) code = base + '_' + suffixe;
  return code;
}
