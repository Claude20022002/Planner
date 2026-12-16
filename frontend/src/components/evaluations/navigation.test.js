// Vérifie que seules les habilitations d'évaluation ouvrent les entrées du menu.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { entreesEvaluations } from './navigation.js';

test('garde la vue étudiante et la saisie accessibles à leurs seuls droits', () => {
  assert.deepEqual(entreesEvaluations({ role: 'admin' }), []);
  assert.deepEqual(entreesEvaluations({ droits: ['parametres.modifier'] }).map(({ path }) => path),
    ['/evaluations/parametres']);
  assert.deepEqual(entreesEvaluations({ droits: ['notes.saisir'] }).map(({ path }) => path), ['/evaluations/saisie']);
  assert.deepEqual(entreesEvaluations({ droits: ['notes.lire.siennes'] }).map(({ path }) => path), ['/mes-resultats']);
});

test('un membre chargé de publier dispose de sa propre entrée jury sans droit de délibérer', () => {
  assert.deepEqual(entreesEvaluations({ droits: ['notes.lire.gestion', 'notes.jury.publier'] }).map(({ path }) => path),
    ['/evaluations/gestion', '/evaluations/jury']);
});
