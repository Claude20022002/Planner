// Rôle : tuiles de l'enseignant (MOB-23, lots 1, 2, 3, 4 et 7a ; MOB-25, lot A) : routes existantes, un logo par tuile, lots non livrés absents, aucun « bientôt ».
import fs from 'fs';
import path from 'path';
import { logoDe } from '../src/navigation/logosModules';
import { RUBRIQUES_ENSEIGNANT, rubriquesEnseignantVisibles } from '../src/navigation/rubriquesEnseignant';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const app = path.join(__dirname, '..', 'src', 'app');
const i18n = require('../src/i18n').default;

const routeExiste = (chemin) => {
  const morceaux = chemin.replace(/^\//, '');
  return [`${morceaux}.jsx`, `${morceaux}/index.jsx`].some((c) => fs.existsSync(path.join(app, c)));
};

test('les tuiles sont Mes classes, Outils, Mes projets, Mon service, Stages encadrés, Mes documents, Bibliothèque : ni Quiz (dans la classe), ni Formulaires', () => {
  expect(rubriquesEnseignantVisibles().map((r) => r.cle)).toEqual(['classes', 'outils', 'projets', 'service', 'stages', 'documents', 'bibliotheque']);
});

test('deux tuiles n’ont jamais le même logo', () => {
  const modules = rubriquesEnseignantVisibles().map((r) => logoDe(r.cle)?.module).filter(Boolean);
  expect(new Set(modules).size).toBe(modules.length);
});

test.each(RUBRIQUES_ENSEIGNANT.map((r) => [r.cle, r.chemin]))('la tuile %s ouvre un écran qui existe (%s)', (_cle, chemin) => {
  expect(routeExiste(chemin)).toBe(true);
});

test('aucune tuile d’un lot non livré, ni d’écran bientôt', () => {
  const cles = rubriquesEnseignantVisibles().map((r) => r.cle);
  for (const absente of ['carriere', 'fiche']) expect(cles).not.toContain(absente);
  const feuille = fs.readFileSync(path.join(__dirname, '..', 'src', 'navigation', 'FeuilleApplications.jsx'), 'utf8');
  expect(feuille).not.toMatch(/bientôt|coming soon/i);
});

test.each(['fr', 'en'])('chaque tuile de l’enseignant a un titre et une aide en %s', (langue) => {
  for (const r of RUBRIQUES_ENSEIGNANT) {
    expect(i18n.exists(`app.rubriques.${r.cle}.titre`, { lng: langue })).toBe(true);
    expect(i18n.exists(`app.rubriques.${r.cle}.aide`, { lng: langue })).toBe(true);
    expect(i18n.exists(`app.applications.noms.${r.cle}`, { lng: langue })).toBe(true);
  }
});
