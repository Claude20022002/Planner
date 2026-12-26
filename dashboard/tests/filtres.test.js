/**
 * Tests des filtres du summary.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { correspond, filtrer, optionsDepuis } from '../js/filtres.js';

const rows = [
  { scenario: 'S1', tension: 'low', solver: 'planner', threads: 1, profile: 'core' },
  { scenario: 'S1', tension: null, solver: 'cpsat', threads: 4, profile: 'core' },
  { scenario: 'S2', tension: 'high', solver: 'planner', threads: 1, profile: 'full' },
];

describe('correspond / filtrer', () => {
  it('filtre par solveur', () => {
    assert.equal(filtrer(rows, { solver: 'planner' }).length, 2);
  });
  it('traite tension nulle comme ∅', () => {
    assert.equal(correspond({ tension: '∅' }, rows[1]), true);
    assert.equal(correspond({ tension: '∅' }, rows[0]), false);
  });
  it('threads numériques', () => {
    assert.equal(filtrer(rows, { threads: '4' }).length, 1);
  });
});

describe('optionsDepuis', () => {
  it('liste les tensions avec ∅', () => {
    const o = optionsDepuis({ runs: rows });
    assert.ok(o.tensions.includes('∅'));
    assert.ok(o.solvers.includes('planner'));
  });
});
