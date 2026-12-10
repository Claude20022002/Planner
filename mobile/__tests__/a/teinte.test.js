// Rôle : fond de la carte du moment (A3 du plan mob-version-a.md) : la teinte de l'accent gardée,
// lisible pour le texte, le texte atténué et l'accent, sur les thèmes clair et sombre.
import { contraste } from '../../../shared/couleurs.js';
import { depuisTsl, fondMoment, versTsl } from '../../src/a/teinte';

const CLAIR = { cellule: '#FFFFFF', lettre: '#1D1D1F', lettreAttenuee: '#5A6472' };
const SOMBRE = { cellule: '#172338', lettre: '#EDF1F7', lettreAttenuee: '#A9B6C8' };

test('passage aller-retour entre « #RRGGBB » et teinte, saturation, clarté', () => {
  for (const c of ['#2A679F', '#17395C', '#A6CAEE', '#FFFFFF', '#000000', '#B03A8C']) expect(depuisTsl(versTsl(c))).toBe(c);
});

test('un accent foncé donne un fond clair de sa teinte, pas un gris (A3)', () => {
  const accent = '#17395C';
  const fond = fondMoment(accent, CLAIR, false);
  const [t, s, l] = versTsl(fond);
  expect(Math.abs(t - versTsl(accent)[0])).toBeLessThan(2);
  expect(s).toBeGreaterThan(0.4);
  expect(l).toBeGreaterThanOrEqual(0.89);
});

test('le fond garde le texte, le texte atténué et l’accent lisibles', () => {
  for (const [accent, couleurs, sombre] of [
    ['#2A679F', CLAIR, false],
    ['#17395C', CLAIR, false],
    ['#A6CAEE', SOMBRE, true],
  ]) {
    const fond = fondMoment(accent, couleurs, sombre);
    expect(contraste(couleurs.lettre, fond)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(couleurs.lettreAttenuee, fond)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(accent, fond)).toBeGreaterThanOrEqual(3);
  }
});
