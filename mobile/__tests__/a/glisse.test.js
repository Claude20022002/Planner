// Rôle : glissé d'un jour à l'autre sur le fil (A14 du plan mob-version-a.md) : sens, seuils, et
// inversion de droite à gauche ; un geste surtout vertical laisse défiler l'écran.
import { estHorizontal, sensGlisse } from '../../src/a/glisse';

test('vers la gauche, le jour suivant ; vers la droite, le précédent', () => {
  expect(sensGlisse(-80, 0)).toBe(1);
  expect(sensGlisse(80, 0)).toBe(-1);
  // Court mais vif : un geste rapide suffit
  expect(sensGlisse(-30, -0.8)).toBe(1);
  // Ni assez loin ni assez vite : rien
  expect(sensGlisse(-30, -0.1)).toBe(0);
});

test('de droite à gauche, le sens s’inverse (RI-42)', () => {
  expect(sensGlisse(-80, 0, true)).toBe(-1);
  expect(sensGlisse(80, 0, true)).toBe(1);
});

test('seul un geste nettement horizontal est pris', () => {
  expect(estHorizontal(40, 5)).toBe(true);
  expect(estHorizontal(40, 30)).toBe(false);
  expect(estHorizontal(10, 0)).toBe(false);
});
