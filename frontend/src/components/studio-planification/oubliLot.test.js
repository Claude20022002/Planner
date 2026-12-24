/**
 * Oubli des lots du studio à la déconnexion : seules les clés du lot partent, quelle que soit la page ouverte.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oublierLotsDuStudio } from './oubliLot.js';
import { cleDuLot } from './lotStudio.js';

// Stockage réduit à l'interface de sessionStorage lue par le module
const stockage = (entrees) => {
  const m = new Map(entrees);
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (cle) => { m.delete(cle); },
    cles: () => [...m.keys()],
  };
};

test('la déconnexion retire chaque lot du studio et garde le reste', () => {
  const lot = cleDuLot({ ecole: 1, compte: 7, vue: 'groupe', id: 3, semaine: '2035-01-08' });
  const s = stockage([[lot, '{}'], ['planner.studio.lot.1.7.salle.2.2035-01-15', '{}'], ['planner.autre', 'x'], ['hp.lang', 'ar']]);
  assert.equal(oublierLotsDuStudio(s), 2);
  assert.deepEqual(s.cles(), ['planner.autre', 'hp.lang']);
});

test('sans stockage, rien ne casse', () => {
  assert.equal(oublierLotsDuStudio(null), 0);
});
