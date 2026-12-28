// Rôle : décor du site sur le mobile (avenant 5, § 3.4 ; chef, 13 déc.) : les feuilles sans le logo de Planner, après le contenu ; les nuages fixes derrière, assez pâles pour le texte gris ; tous décoratifs.
import fs from 'fs';
import path from 'path';
import { doublerEcrans } from '../aides-test/ecrans';

const { monter } = doublerEcrans(jest);
const racine = path.join(__dirname, '..');
const lire = (...p) => fs.readFileSync(path.join(racine, 'src', ...p), 'utf8');
const { OPACITES, largeurFeuilles, default: DecorFond } = require('../src/navigation/DecorFond');
const { NUAGES, OPACITE_NUAGES, ellipses, default: Nuages } = require('../src/navigation/Nuages');

test('l\'illustration est dans mobile/assets ; plus de logo de Planner dans le décor', () => {
  expect(fs.existsSync(path.join(racine, 'assets', 'fond-applications.webp'))).toBe(true);
  expect(fs.existsSync(path.join(racine, 'assets', 'fond-horloge.png'))).toBe(false);
  expect(lire('navigation', 'DecorFond.jsx')).not.toMatch(/horloge|require\([^)]*frontend/i);
});

test('opacités et taille des feuilles du site', () => {
  expect(OPACITES).toEqual({ feuillesClair: 0.72, feuillesSombre: 0.32 });
  expect(largeurFeuilles(320)).toBe(153.6);
  expect(largeurFeuilles(412)).toBe(192);
});

test('nuages : les onze ellipses du site ; en clair, 0,11 au plus pour que le texte gris garde 4,5:1', () => {
  expect(NUAGES).toHaveLength(11);
  expect(OPACITE_NUAGES.clair).toBeLessThanOrEqual(0.11);
  expect(OPACITE_NUAGES.sombre).toBe(0.09);
  const [premier, lobe] = ellipses(400, 800);
  expect(premier).toEqual({ cx: 36, cy: 216, rx: 68, ry: 24, plein: 0.18 });
  expect(lobe.cy).toBe(200);
  expect(lobe.ry).toBeCloseTo(28);
});

test.each([[DecorFond], [Nuages]])('décoratif : caché au lecteur d\'écran et insensible au toucher (%#)', async (Composant) => {
  const rendu = await monter(Composant);
  const cadre = rendu.root.findAll((n) => n.type === 'View')[0];
  expect(cadre.props.accessibilityElementsHidden).toBe(true);
  expect(cadre.props.importantForAccessibility).toBe('no-hide-descendants');
  expect(cadre.props.pointerEvents).toBe('none');
});

test.each([
  [['app', '(onglets)', 'index.jsx']],
  [['navigation', 'FeuilleApplications.jsx']],
])('%s : les nuages derrière le contenu, les feuilles en dernier, jamais sous un texte', (fichier) => {
  const source = lire(...fichier);
  expect(source).toMatch(/<Nuages \/>\s*<(ScrollView|Defilement)/);
  expect(source).toMatch(/<DecorFond \/>\s*<\/(ScrollView|Defilement)>/);
});
