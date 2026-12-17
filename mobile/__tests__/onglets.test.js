// Rôle : barre d'onglets et rubriques (avenant 2, § 3 ; avenant 5, § 3.1) : chaque rubrique ouvre un écran qui existe et a ses textes en français et en anglais.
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

test('cinq entrées : Aujourd\'hui, Planning, Scanner, Applications, Compte ; bibliothèque et jeux hors de la barre (avenant 5, § 3.1)', () => {
  const source = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  const visibles = [...source.matchAll(/<Tabs\.Screen\s+name="(\w+)"/g)].map((m) => m[1]);
  expect(visibles).toEqual(['index', 'semaine', 'scan', 'applications', 'compte']);
  expect(source).not.toMatch(/href:\s*null/);
  // Études et Ressources ne sont plus des onglets : elles sont rangées dans la feuille Applications
  for (const nom of ['etudes', 'ressources']) expect(fs.existsSync(path.join(app, '(onglets)', `${nom}.jsx`))).toBe(false);
});

test('Applications, comme le Scanner, ne change pas d\'onglet : le toucher ouvre la feuille', () => {
  const source = fs.readFileSync(path.join(app, '(onglets)', '_layout.jsx'), 'utf8');
  const bloc = source.slice(source.indexOf('name="applications"'), source.indexOf('name="compte"'));
  expect(bloc).toMatch(/evenement\.preventDefault\(\)/);
  expect(bloc).toMatch(/ouvrirApplications\(\)/);
});

test('plus de bouton du compte dans les en-têtes : le compte est un onglet', () => {
  expect(fs.existsSync(path.join(__dirname, '..', 'src', 'ui', 'BoutonCompte.jsx'))).toBe(false);
  for (const f of ['index.jsx', 'semaine.jsx']) expect(fs.readFileSync(path.join(app, '(onglets)', f), 'utf8')).not.toMatch(/BoutonCompte/);
});

test.each(['fr', 'en'])('l\'onglet Applications a son nom en %s', (langue) => {
  expect(i18n.exists('app.onglets.applications', { lng: langue })).toBe(true);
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

test('Mes documents est une tuile d\'Études et n\'est plus une ligne du Compte ; son retour est celui des autres tuiles (chef, 16 déc.)', () => {
  expect(RUBRIQUES_ETUDES.find((r) => r.cle === 'documents')).toEqual({ cle: 'documents', chemin: '/documents' });
  const lireSrc = (...m) => fs.readFileSync(path.join(__dirname, '..', 'src', ...m), 'utf8');
  expect(lireSrc('app', '(onglets)', 'compte.jsx')).not.toMatch(/GroupeScolarite|Mes documents/);
  expect(lireSrc('app', 'documents', 'index.jsx')).toMatch(/revenirVersApplications\(router\)/);
  // L'icône Lucide d'attente a laissé place au logo du module (avenant 6, lot 13h)
  expect(require('../src/navigation/logosModules').logoDe('documents').module).toBe('documents');
});
