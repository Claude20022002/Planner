// Rôle : décor du site sur le mobile (avenant 5, § 3.4) : images copiées dans assets, opacités du site, caché au lecteur d'écran, posé après le contenu d'Aujourd'hui et de la feuille Applications, jamais sous un texte.
import fs from 'fs';
import path from 'path';
import { doublerEcrans } from '../aides-test/ecrans';

const { monter } = doublerEcrans(jest);
const racine = path.join(__dirname, '..');
const lire = (...p) => fs.readFileSync(path.join(racine, 'src', ...p), 'utf8');
const { OPACITES, taillesDecor, default: DecorFond } = require('../src/navigation/DecorFond');

test('les deux images sont dans mobile/assets, sans lien vers le dossier du site', () => {
  for (const f of ['fond-horloge.png', 'fond-applications.webp']) expect(fs.existsSync(path.join(racine, 'assets', f))).toBe(true);
  expect(lire('navigation', 'DecorFond.jsx')).not.toMatch(/require\([^)]*frontend/);
});

test('opacités et tailles du site', () => {
  expect(OPACITES).toEqual({ horloge: 0.09, feuillesClair: 0.72, feuillesSombre: 0.32 });
  expect(taillesDecor(320)).toEqual({ horloge: 64, feuilles: 153.6 });
  expect(taillesDecor(412)).toEqual({ horloge: 82.4, feuilles: 192 });
  expect(taillesDecor(600).horloge).toBe(96);
});

test('décoratif : caché au lecteur d\'écran, insensible au toucher, de gauche à droite', async () => {
  const rendu = await monter(DecorFond);
  const cadre = rendu.root.findAll((n) => n.type === 'View')[0];
  expect(cadre.props.accessibilityElementsHidden).toBe(true);
  expect(cadre.props.importantForAccessibility).toBe('no-hide-descendants');
  expect(cadre.props.pointerEvents).toBe('none');
  expect(cadre.props.style.direction).toBe('ltr');
  expect(rendu.root.findAll((n) => n.type === 'Image')).toHaveLength(2);
});

test.each([
  [['app', '(onglets)', 'index.jsx'], 'Aujourd\'hui'],
  [['navigation', 'FeuilleApplications.jsx'], 'la feuille Applications'],
])('%s : le décor est le dernier élément du contenu qui défile (%s), jamais sous un texte', (fichier) => {
  const source = lire(...fichier);
  expect(source).toMatch(/<DecorFond \/>\s*<\/ScrollView>/);
  expect(source.match(/<DecorFond \/>/g)).toHaveLength(1);
});
