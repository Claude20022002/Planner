// Rôle : barre d'onglets et rubriques (avenant 2, § 3) : chaque rubrique ouvre un écran qui existe et a ses textes en français et en anglais.
import fs from 'fs';
import path from 'path';
import { RUBRIQUES_ETUDES, RUBRIQUES_RESSOURCES } from '../src/navigation/rubriques';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const app = path.join(__dirname, '..', 'src', 'app');
const i18n = require('../src/i18n').default;

/** Fichier de route d'Expo Router pour un chemin (groupes entre parenthèses compris) */
const routeExiste = (chemin) => {
  const morceaux = chemin.replace(/^\//, '');
  const candidats = [`${morceaux}.jsx`, `${morceaux}/index.jsx`, `(onglets)/${morceaux}.jsx`];
  return candidats.some((c) => fs.existsSync(path.join(app, c)));
};

const toutes = [...RUBRIQUES_ETUDES, ...RUBRIQUES_RESSOURCES];

test.each(toutes.map((r) => [r.cle, r.chemin]))('la rubrique %s ouvre un écran qui existe (%s)', (_cle, chemin) => {
  expect(routeExiste(chemin)).toBe(true);
});

test.each(['fr', 'en'])('chaque rubrique a un titre et une aide en %s', (langue) => {
  for (const r of toutes) {
    for (const champ of ['titre', 'aide']) {
      const cle = `app.rubriques.${r.cle}.${champ}`;
      expect(i18n.exists(cle, { lng: langue })).toBe(true);
    }
  }
});

test("Ressources ne propose pas les jeux : un quiz ou un jeu s'ouvre par le scan (§ 10, réponse 40)", () => {
  expect(RUBRIQUES_RESSOURCES.map((r) => r.cle)).not.toContain('jeux');
  expect(toutes.map((r) => r.chemin)).not.toContain('/jeux');
});

test('cinq onglets visibles, dans l\'ordre de fréquence ; compte, bibliothèque et jeux hors de la barre', () => {
  const source = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  const visibles = [...source.matchAll(/<Tabs\.Screen\s+name="(\w+)"(?![^>]*href: null)/g)].map((m) => m[1]);
  expect(visibles).toEqual(['index', 'semaine', 'scan', 'etudes', 'ressources']);
  for (const cache of ['bibliotheque', 'jeux', 'compte']) expect(source).toMatch(new RegExp(`name="${cache}" options=\{\{ href: null \}\}`));
});

test('aucun mouvement au changement d\'onglet (avenant 2, § 5)', () => {
  const source = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  expect(source).not.toMatch(/animation:\s*'(shift|fade)'/);
});

test('Lucide importé icône par icône, jamais en entier (poids, EP-19)', () => {
  const lire = (dossier) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lire(path.join(dossier, e.name)) : [path.join(dossier, e.name)]));
  for (const f of lire(path.join(__dirname, '..', 'src')).filter((x) => /\.jsx?$/.test(x))) {
    expect(fs.readFileSync(f, 'utf8')).not.toMatch(/from 'lucide-react-native';/);
  }
});
