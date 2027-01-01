/**
 * Bandes gap du prompt chef + porte NON FIABLE si invalid_runs > 0.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BANDES_GAP } from '../js/vues/gap.js';
import { genererDonneesFactices, genererResumeCourt, CRITERES_NOTE } from '../outils/donnees-factices.mjs';

describe('bandes gap', () => {
  it('suit les seuils du chef', () => {
    assert.deepEqual(BANDES_GAP.map((b) => b.max), [1, 3, 5, 10, Infinity]);
  });
});

describe('données fictives', () => {
  it('porte NON FIABLE si runs invalides', () => {
    const s = genererResumeCourt();
    if (s.gate.invalid_runs > 0) {
      assert.equal(s.gate.status, 'NON FIABLE');
    }
  });

  it('solveurs et critères du prompt', () => {
    const s = genererResumeCourt();
    const noms = new Set(s.runs.map((r) => r.solver));
    for (const n of ['planner', 'planner-fix', 'cpsat', 'highs', 'cbc']) {
      assert.ok(noms.has(n), n);
    }
    const ids = s.score.criteria.map((c) => c.id);
    assert.deepEqual(ids, CRITERES_NOTE.map((c) => c.id));
    assert.deepEqual(
      s.score.criteria.map((c) => c.weight),
      [20, 25, 20, 15, 10, 10],
    );
  });

  it('résumé court sous 50 Ko empaqueté', async () => {
    const { empaqueterObjet } = await import('../outils/empaqueter.mjs');
    const js = empaqueterObjet(genererResumeCourt());
    assert.ok(Buffer.byteLength(js, 'utf8') <= 50 * 1024, `${Buffer.byteLength(js)} octets`);
  });

  it('10k runs restent disponibles à la demande', () => {
    const s = genererDonneesFactices();
    assert.equal(s.runs.length, 10_000);
    assert.ok(s.gate.invalid_runs > 0);
    assert.equal(s.gate.status, 'NON FIABLE');
  });
});
