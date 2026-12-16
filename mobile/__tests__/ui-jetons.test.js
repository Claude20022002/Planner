// Rôle : le thème de Paper et les variables de NativeWind viennent du thème de la charte, sans valeur écrite à la main.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
import fs from 'fs';
import path from 'path';
import { THEMES } from '../src/theme';
import { VARIABLES, themePaper, variablesTailwind, versCanaux } from '../src/ui/jetonsUi';

const BASE = { dark: false, colors: { primary: 'x', tertiary: 't' }, fonts: { bodyMedium: { fontSize: 14 }, titleLarge: { fontSize: 22 } } };

test('une couleur #RRGGBB devient « R G B », une autre forme est refusée', () => {
  expect(versCanaux('#17395C')).toBe('23 57 92');
  expect(versCanaux('rgba(0,0,0,0.1)')).toBeNull();
  expect(versCanaux(undefined)).toBeNull();
});

test.each(['clair', 'sombre'])('thème %s : une variable par couleur du thème', (id) => {
  const vars = variablesTailwind(THEMES[id].couleurs);
  for (const [nom, cle] of Object.entries(VARIABLES)) {
    expect(vars[`--${nom}`]).toBe(versCanaux(THEMES[id].couleurs[cle]));
  }
});

test('la couleur de l\'école (accent) passe dans Tailwind et dans Paper', () => {
  const theme = { ...THEMES.clair, couleurs: { ...THEMES.clair.couleurs, accent: '#0E7490' } };
  expect(variablesTailwind(theme.couleurs)['--accent']).toBe('14 116 144');
  expect(themePaper(theme, BASE).colors.primary).toBe('#0E7490');
});

test('Paper : fonds, texte, bords et erreur du thème ; le reste de MD3 est gardé', () => {
  const p = themePaper(THEMES.sombre, BASE);
  const c = THEMES.sombre.couleurs;
  expect(p.dark).toBe(true);
  expect(p.colors).toMatchObject({ background: c.fond, surface: c.cellule, onSurface: c.lettre, outline: c.bord, error: c.annule, tertiary: 't' });
});

test('Paper : polices Inter de la charte, gras pour les titres', () => {
  const p = themePaper(THEMES.clair, BASE);
  expect(p.fonts.titleLarge).toEqual({ fontSize: 22, fontFamily: THEMES.clair.polices.panneauGras });
  expect(p.fonts.bodyMedium.fontFamily).toBe(THEMES.clair.polices.texte);
});

test('aucune couleur écrite à la main dans le kit ni dans la configuration de Tailwind', () => {
  const fichiers = fs.readdirSync(path.join(__dirname, '..', 'src', 'ui')).map((f) => path.join('src', 'ui', f)).concat('tailwind.config.js');
  for (const f of fichiers) expect(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).not.toMatch(/#[0-9A-Fa-f]{6}\b/);
});
