// Rôle : le logo de l'école dans l'en-tête garde ses proportions, à la bonne taille, sans répéter le nom (chef, 9 déc.).
import fs from 'fs';
import path from 'path';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { HAUTEUR_LOGO, LARGEUR_MAX_LOGO, largeurLogo } from '../src/ecole';

const badge = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui', 'BadgeEcole.jsx'), 'utf8');

test('un logo en largeur prend sa largeur à hauteur fixe, sans dépasser le plafond', () => {
  expect(largeurLogo(400, 100)).toBe(HAUTEUR_LOGO * 4);
  expect(largeurLogo(2000, 100)).toBe(LARGEUR_MAX_LOGO);
  expect(LARGEUR_MAX_LOGO).toBeGreaterThan(HAUTEUR_LOGO * 4);
});

test('un logo carré, ou de taille inconnue, reste un carré de la hauteur du logo', () => {
  expect(largeurLogo(256, 256)).toBe(HAUTEUR_LOGO);
  expect(largeurLogo(undefined, undefined)).toBe(HAUTEUR_LOGO);
  expect(largeurLogo(0, 0)).toBe(HAUTEUR_LOGO);
});

test("ni vignette ni logo trop grand : 20 px était trop petit, 32 px trop grand (chef, 9 déc.)", () => {
  expect(badge).not.toMatch(/h-5 w-5/);
  expect(badge).toMatch(/largeurLogo\(/);
  expect(HAUTEUR_LOGO).toBeGreaterThan(20);
  expect(HAUTEUR_LOGO).toBeLessThan(32);
});

test("en thème sombre, le logo repose sur le blanc de la charte, et le clair ne gagne pas de plaque", () => {
  expect(badge).toMatch(/sombre \? \{/);
  expect(badge).toMatch(/THEMES\.clair\.couleurs\.cellule/);
});

test("le nom n'est écrit que sans logo, puisque le logo le porte déjà (« le titre se répète »)", () => {
  expect(badge).toMatch(/avecLogo \? \(/);
  expect(badge).toMatch(/\) : \(\s*<Text/);
  // Le lecteur d'écran lit toujours le nom de l'école
  expect(badge).toMatch(/accessibilityLabel=\{badge\.nom\}/);
});
