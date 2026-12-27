// Rôle : tuiles de l'enseignant (MOB-23, lots 1, 3, 4, 5 et 7a) : routes existantes, lots non livrés absents, aucun « bientôt ».
import fs from 'fs';
import path from 'path';
import { RUBRIQUES_ENSEIGNANT, rubriquesEnseignantVisibles } from '../src/navigation/rubriquesEnseignant';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const app = path.join(__dirname, '..', 'src', 'app');
const i18n = require('../src/i18n').default;

const routeExiste = (chemin) => {
  const morceaux = chemin.replace(/^\//, '');
  return [`${morceaux}.jsx`, `${morceaux}/index.jsx`].some((c) => fs.existsSync(path.join(app, c)));
};

test('les tuiles des lots 1, 3, 4, 5 et 7a sont Mes classes, Quiz et jeux, Mes quiz, Formulaires, Mes projets, Stages encadrés, Mes documents, Bibliothèque', () => {
  expect(rubriquesEnseignantVisibles().map((r) => r.cle)).toEqual(['classes', 'direct', 'quiz', 'formulaires', 'projets', 'stages', 'documents', 'bibliotheque']);
});

test.each(RUBRIQUES_ENSEIGNANT.map((r) => [r.cle, r.chemin]))('la tuile %s ouvre un écran qui existe (%s)', (_cle, chemin) => {
  expect(routeExiste(chemin)).toBe(true);
});

test('aucune tuile d’un lot non livré, ni d’écran bientôt', () => {
  const cles = rubriquesEnseignantVisibles().map((r) => r.cle);
  for (const absente of ['service', 'carriere', 'fiche']) expect(cles).not.toContain(absente);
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
