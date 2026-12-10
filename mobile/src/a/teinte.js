import { contraste, HEXA, melanger } from '../../../shared/couleurs.js';

/**
 * Fond de la carte du moment (version A, A3 du plan mob-version-a.md, § 4.4). Mêler l'accent à la
 * surface tirait au gris quand l'accent est foncé (un bleu nuit dans du blanc donne un gris bleuté).
 * On garde ici sa teinte et sa saturation et on ne change que sa clarté : très clair sur un thème
 * clair, profond sur un thème sombre. Le premier fond qui garde le texte, le texte atténué (4,5:1)
 * et l'accent (3:1) lisibles l'emporte ; à défaut, l'ancien mélange, puis la surface. Règle pure.
 */

const CLARTES = { clair: [0.9, 0.93, 0.95, 0.97], sombre: [0.26, 0.23, 0.2, 0.18] };
// Un fond sombre trop saturé fatigue l'œil et fait vibrer le texte clair
const SATURATION_MAX = { clair: 1, sombre: 0.55 };
const MELANGES = [0.14, 0.1, 0.06];

/** « #RRGGBB » → [teinte en degrés, saturation, clarté], de 0 à 1 */
export const versTsl = (hexa) => {
  const [r, v, b] = [1, 3, 5].map((i) => parseInt(hexa.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, v, b);
  const min = Math.min(r, v, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let t;
  if (max === r) t = ((v - b) / d) % 6;
  else if (max === v) t = (b - r) / d + 2;
  else t = (r - v) / d + 4;
  return [(t * 60 + 360) % 360, s, l];
};

/** [teinte, saturation, clarté] → « #RRGGBB » */
export const depuisTsl = ([t, s, l]) => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((t / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, v, b] = t < 60 ? [c, x, 0] : t < 120 ? [x, c, 0] : t < 180 ? [0, c, x] : t < 240 ? [0, x, c] : t < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, v, b].map((n) => Math.round((n + m) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
};

/**
 * @param {string} accent - l'accent de A
 * @param {{ cellule: string, lettre: string, lettreAttenuee: string }} couleurs - celles du thème
 * @param {boolean} sombre - thème sombre
 */
export const fondMoment = (accent, { cellule, lettre, lettreAttenuee }, sombre = false) => {
  const lisible = (f) => contraste(lettre, f) >= 4.5 && contraste(lettreAttenuee, f) >= 4.5 && contraste(accent, f) >= 3;
  const mode = sombre ? 'sombre' : 'clair';
  const nets = HEXA.test(accent)
    ? CLARTES[mode].map((l) => {
        const [t, s] = versTsl(accent);
        return depuisTsl([t, Math.min(s, SATURATION_MAX[mode]), l]);
      })
    : [];
  const melanges = MELANGES.map((t) => melanger(cellule, accent, t));
  return [...nets, ...melanges].find(lisible) ?? cellule;
};
