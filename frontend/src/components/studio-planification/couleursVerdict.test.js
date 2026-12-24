/**
 * Contraste du verdict des cases (A1, WCAG 1.4.3) : calculé sur le vrai thème de la charte, en clair et en
 * sombre, pour le mot sur sa pastille teintée à 12 % (4,5:1) et pour l'icône du détail sur le papier (3:1).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireTheme } from '../../design-system/themeCharte.js';
import { COULEURS_VERDICT, couleurVerdict } from './couleursVerdict.js';

const rgb = (c) => {
  if (c.startsWith('rgb')) return c.match(/\d+/g).slice(0, 3).map(Number);
  const h = c.replace('#', '');
  const plein = h.length === 3 ? [...h].map((x) => x + x).join('') : h;
  return [0, 2, 4].map((i) => parseInt(plein.slice(i, i + 2), 16));
};
const luminance = (c) => {
  const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const rapport = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
// color-mix(in srgb, currentColor 12 %, transparent) posé sur le papier
const pastille = (c, fond) => c.map((v, i) => Math.round(v * 0.12 + fond[i] * 0.88));

for (const mode of ['light', 'dark']) {
  const theme = construireTheme(mode, 'fr');
  const papier = rgb(theme.palette.background.paper);
  for (const etat of Object.keys(COULEURS_VERDICT)) {
    test(`${mode} : « ${etat} » garde 4,5:1 sur sa pastille`, () => {
      const c = rgb(couleurVerdict(etat)(theme));
      const r = rapport(c, pastille(c, papier));
      assert.ok(r >= 4.5, `${etat} en ${mode} : ${r.toFixed(2)}:1`);
    });
  }
  for (const etat of ['impossible', 'possible_mais']) {
    test(`${mode} : l'icône « ${etat} » du détail garde 3:1 sur le papier`, () => {
      const r = rapport(rgb(couleurVerdict(etat)(theme)), papier);
      assert.ok(r >= 3, `${etat} en ${mode} : ${r.toFixed(2)}:1`);
    });
  }
}
