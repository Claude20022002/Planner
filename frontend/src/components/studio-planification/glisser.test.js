/**
 * Glisser du studio (EDT-09 E3b) : seuil, décision du dépôt, forçage seulement si tous les bloquants le permettent.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloquantsForcables, decisionDuDepot, depasseSeuil, poseDeLaCase } from './glisser.js';

test('le seuil de 4 px distingue le clic du glisser', () => {
  assert.equal(depasseSeuil(2, 2), false);
  assert.equal(depasseSeuil(4, 0), true);
});

test('possible et possible, mais : poser ; actuel : ignorer', () => {
  assert.equal(decisionDuDepot({ verdict: 'possible' }).action, 'poser');
  assert.equal(decisionDuDepot({ verdict: 'possible_mais' }).action, 'poser');
  assert.equal(decisionDuDepot({ verdict: 'actuel' }).action, 'ignorer');
});

test('impossible : refus, sauf forçage si le compte peut forcer et que les bloquants le permettent', () => {
  const conflit = [{ code: 'conflit_salle', bloquant: true }];
  const plafond = [{ code: 'capacite', bloquant: true, forceable: false }];
  assert.equal(decisionDuDepot({ verdict: 'impossible', violations: conflit, peutForcer: false }).action, 'refuser');
  assert.equal(decisionDuDepot({ verdict: 'impossible', violations: conflit, peutForcer: true }).action, 'forcer');
  assert.equal(decisionDuDepot({ verdict: 'impossible', violations: plafond, peutForcer: true }).action, 'refuser');
  assert.equal(bloquantsForcables(conflit), true);
  assert.equal(bloquantsForcables(plafond), false);
});

test('la pose d’une case ne change que la date et le créneau', () => {
  assert.deepEqual(poseDeLaCase({ date: '2035-01-09', id_creneau: 3 }), { date_seance: '2035-01-09', id_creneau: 3 });
  assert.equal(poseDeLaCase(null), null);
});
