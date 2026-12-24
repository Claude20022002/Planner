// Rôle : l'enseignant a quatre onglets, dont Applications ; l'étudiant garde les siens (MOB-23, lot 1).
import fs from 'fs';
import path from 'path';
import { ONGLETS_ENSEIGNANT, ONGLETS_VISIBLES, ongletsDuRole, routesVisibles } from '../src/navigation/barre';

const layout = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', '(onglets)', '_layout.jsx'), 'utf8');

test('l’enseignant a Aujourd’hui, Semaine, Applications et Compte', () => {
  expect(ONGLETS_ENSEIGNANT).toEqual(['index', 'semaine', 'applications', 'compte']);
  const routes = ONGLETS_VISIBLES.map((name) => ({ name, key: `${name}-1` }));
  expect(routesVisibles(routes, 'enseignant').map((r) => r.name)).toEqual(ONGLETS_ENSEIGNANT);
});

test('l’étudiant garde ses cinq onglets, scan compris', () => {
  expect(ongletsDuRole('etudiant')).toEqual(ONGLETS_VISIBLES);
  expect(ONGLETS_VISIBLES).toEqual(['index', 'semaine', 'scan', 'applications', 'compte']);
});

test('la feuille Applications s’ouvre aussi pour l’enseignant', () => {
  expect(layout).toMatch(/name="applications"/);
  expect(layout).toMatch(/<FeuilleApplications/);
  expect(layout).not.toMatch(/enseignant \? null : <FeuilleApplications/);
});
